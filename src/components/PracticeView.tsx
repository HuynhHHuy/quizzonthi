import { useMemo, useState } from 'react';
import {
  ArrowLeft,
  Calculator,
  CheckCircle2,
  Eye,
  EyeOff,
  HelpCircle,
  RotateCcw,
  Star,
  XCircle,
} from 'lucide-react';
import type { Exam, Subject } from '../types/exam';
import { DataTable } from './DataTable';

type PracticeTab = 'mcq' | 'tf' | 'short' | 'essay';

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
      ? 'Ôn lại câu làm sai'
      : filter === 'bookmarks'
        ? 'Câu đã đánh dấu sao'
        : 'Ôn tập tự do';

  const mcqAnsweredCount = mcqList.filter((q) => mcqSelected[q.id]).length;
  const mcqCorrectCount = mcqList.filter(
    (q) => mcqSelected[q.id] && q.answer && mcqSelected[q.id] === q.answer
  ).length;

  return (
    <main className="mx-auto max-w-4xl px-4 py-6 sm:px-6 sm:py-8">
      {/* Header */}
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <div>
          <button
            onClick={onBack}
            className="mb-2 inline-flex items-center gap-1.5 text-sm font-semibold text-slate-600 transition hover:text-blue-700 dark:text-slate-400 dark:hover:text-blue-400"
          >
            <ArrowLeft className="h-4 w-4" />
            Quay lại {subject.name}
          </button>
          <h1 className="text-xl font-extrabold text-slate-900 dark:text-white sm:text-2xl">
            {modeTitle} — {subject.shortName}
          </h1>
        </div>

        {activeTab === 'mcq' && mcqAnsweredCount > 0 && (
          <div className="flex items-center gap-2">
            <span className="rounded-xl bg-blue-50 px-3 py-1.5 text-xs font-bold text-blue-800 dark:bg-blue-950/60 dark:text-blue-300">
              Đúng {mcqCorrectCount}/{mcqAnsweredCount} câu đã làm
            </span>
            <button
              onClick={() => setMcqSelected({})}
              className="inline-flex items-center gap-1 rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-600 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              Làm lại
            </button>
          </div>
        )}
      </div>

      {/* Section Tabs */}
      <div className="mb-6 flex gap-2 overflow-x-auto pb-1">
        <button
          onClick={() => setActiveTab('mcq')}
          className={`shrink-0 rounded-xl px-4 py-2.5 text-xs font-bold transition sm:text-sm ${
            activeTab === 'mcq'
              ? 'bg-blue-700 text-white shadow-sm'
              : 'border border-slate-200 bg-white text-slate-700 hover:bg-slate-50 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300'
          }`}
        >
          Phần I: Trắc nghiệm ({mcqList.length})
        </button>

        <button
          onClick={() => setActiveTab('tf')}
          className={`shrink-0 rounded-xl px-4 py-2.5 text-xs font-bold transition sm:text-sm ${
            activeTab === 'tf'
              ? 'bg-blue-700 text-white shadow-sm'
              : 'border border-slate-200 bg-white text-slate-700 hover:bg-slate-50 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300'
          }`}
        >
          Phần II: Đúng – Sai ({tfList.length})
        </button>

        {filter === 'all' && (exam.formulas.length > 0 || exam.shortAnswer.length > 0) && (
          <button
            onClick={() => setActiveTab('short')}
            className={`shrink-0 rounded-xl px-4 py-2.5 text-xs font-bold transition sm:text-sm ${
              activeTab === 'short'
                ? 'bg-blue-700 text-white shadow-sm'
                : 'border border-slate-200 bg-white text-slate-700 hover:bg-slate-50 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300'
            }`}
          >
            Phần III: {exam.shortAnswer.length > 0 ? `Trả lời ngắn (${exam.shortAnswer.length})` : 'Công thức'}
          </button>
        )}

        {(filter === 'all' || essayList.length > 0) && exam.essay.length > 0 && (
          <button
            onClick={() => setActiveTab('essay')}
            className={`shrink-0 rounded-xl px-4 py-2.5 text-xs font-bold transition sm:text-sm ${
              activeTab === 'essay'
                ? 'bg-blue-700 text-white shadow-sm'
                : 'border border-slate-200 bg-white text-slate-700 hover:bg-slate-50 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300'
            }`}
          >
            Phần IV: Tự luận ({essayList.length})
          </button>
        )}
      </div>

      {/* PART I: MCQ */}
      {activeTab === 'mcq' && (
        <div className="space-y-4">
          {mcqList.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-slate-300 p-10 text-center text-sm text-slate-500 dark:border-slate-700 dark:text-slate-400">
              Không có câu trắc nghiệm nào trong mục này.
            </div>
          ) : (
            mcqList.map((q) => {
              const chosen = mcqSelected[q.id];
              const isBookmarked = bookmarkIds.includes(q.id);
              const isAnswered = Boolean(chosen);
              const isCorrect = isAnswered && q.answer === chosen;

              return (
                <article
                  key={q.id}
                  className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs dark:border-slate-800 dark:bg-slate-900"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="text-sm leading-relaxed text-slate-900 dark:text-slate-100 sm:text-base">
                      <span className="mr-2 inline-block rounded-lg bg-blue-100 px-2 py-0.5 text-xs font-extrabold text-blue-800 dark:bg-blue-900/60 dark:text-blue-200">
                        Câu {q.number}
                      </span>
                      <span className="font-semibold">{q.prompt}</span>
                    </div>
                    <button
                      onClick={() => onToggleBookmark(q.id)}
                      title={isBookmarked ? 'Bỏ đánh dấu' : 'Đánh dấu câu cần nhớ'}
                      className={`shrink-0 rounded-lg p-1.5 transition ${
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

                  <div className="mt-4 grid gap-2.5 sm:grid-cols-2">
                    {q.options.map((opt) => {
                      const isThisChosen = chosen === opt.label;
                      const isThisCorrect = q.answer === opt.label;

                      let btnStyle =
                        'border-slate-200 bg-slate-50/60 text-slate-800 hover:border-blue-400 hover:bg-blue-50/40 dark:border-slate-700 dark:bg-slate-800/60 dark:text-slate-200 dark:hover:border-blue-500';

                      if (isAnswered) {
                        if (isThisCorrect) {
                          btnStyle =
                            'border-emerald-500 bg-emerald-50 text-emerald-950 dark:border-emerald-500 dark:bg-emerald-950/50 dark:text-emerald-100';
                        } else if (isThisChosen && !isThisCorrect) {
                          btnStyle =
                            'border-rose-500 bg-rose-50 text-rose-950 dark:border-rose-500 dark:bg-rose-950/50 dark:text-rose-100';
                        } else {
                          btnStyle =
                            'border-slate-200 bg-white opacity-60 dark:border-slate-800 dark:bg-slate-900';
                        }
                      }

                      return (
                        <button
                          key={opt.label}
                          onClick={() => handleChooseMcq(q.id, opt.label, q.answer)}
                          className={`flex items-start gap-2.5 rounded-xl border p-3 text-left text-sm transition ${btnStyle}`}
                        >
                          <span className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-lg bg-white/80 text-xs font-extrabold shadow-2xs dark:bg-slate-900/70">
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
            })
          )}
        </div>
      )}

      {/* PART II: TRUE / FALSE */}
      {activeTab === 'tf' && (
        <div className="space-y-5">
          {tfList.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-slate-300 p-10 text-center text-sm text-slate-500 dark:border-slate-700 dark:text-slate-400">
              Không có câu Đúng – Sai nào trong mục này.
            </div>
          ) : (
            tfList.map((q) => {
              const userSt = tfSelected[q.id] || {};
              const isBookmarked = bookmarkIds.includes(q.id);

              return (
                <article
                  key={q.id}
                  className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs dark:border-slate-800 dark:bg-slate-900"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-center gap-2">
                      <span className="rounded-lg bg-indigo-100 px-2.5 py-1 text-xs font-extrabold text-indigo-800 dark:bg-indigo-900/60 dark:text-indigo-200">
                        Câu {q.number}
                      </span>
                      <span className="text-sm font-bold text-slate-900 dark:text-white">
                        {q.prompt}
                      </span>
                    </div>
                    <button
                      onClick={() => onToggleBookmark(q.id)}
                      className={`shrink-0 rounded-lg p-1.5 transition ${
                        isBookmarked
                          ? 'bg-amber-100 text-amber-500 dark:bg-amber-950/60'
                          : 'text-slate-400 hover:bg-slate-100 hover:text-amber-500 dark:hover:bg-slate-800'
                      }`}
                    >
                      <Star className={`h-4 w-4 ${isBookmarked ? 'fill-current' : ''}`} />
                    </button>
                  </div>

                  {q.passage.length > 0 && (
                    <div className="mt-3 rounded-xl border-l-4 border-indigo-500 bg-slate-50 p-4 text-sm italic leading-relaxed text-slate-700 dark:bg-slate-800/70 dark:text-slate-300">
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
                          <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
                            <p className="text-sm leading-relaxed text-slate-800 dark:text-slate-200">
                              <span className="mr-1.5 font-extrabold uppercase text-indigo-600 dark:text-indigo-400">
                                {st.label})
                              </span>
                              {st.text}
                            </p>

                            <div className="flex shrink-0 items-center gap-2">
                              {[
                                { label: 'Đúng', val: true },
                                { label: 'Sai', val: false },
                              ].map((btn) => {
                                const isPicked = chosen === btn.val;
                                let cls =
                                  'border-slate-200 bg-slate-50 text-slate-700 hover:border-blue-400 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200';
                                if (answered) {
                                  if (st.answer === btn.val) {
                                    cls =
                                      'border-emerald-500 bg-emerald-500 text-white font-bold';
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
                                    className={`min-w-[68px] rounded-lg border px-3 py-1.5 text-xs font-semibold transition ${cls}`}
                                  >
                                    {btn.label}
                                  </button>
                                );
                              })}
                            </div>
                          </div>

                          {answered && st.explanation && (
                            <p
                              className={`mt-2.5 rounded-lg px-3 py-2 text-xs ${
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
            })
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
                    className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs dark:border-slate-800 dark:bg-slate-900"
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
                        className="w-48 rounded-xl border border-slate-300 bg-slate-50 px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                      />
                      <button
                        onClick={() => setShortChecked((prev) => ({ ...prev, [q.id]: true }))}
                        className="rounded-xl bg-blue-700 px-4 py-2 text-xs font-bold text-white hover:bg-blue-800"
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
            <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs dark:border-slate-800 dark:bg-slate-900">
              <div className="flex items-center gap-2.5 text-amber-600 dark:text-amber-400">
                <Calculator className="h-5 w-5" />
                <h2 className="text-base font-bold text-slate-900 dark:text-white">
                  Tổng hợp công thức &amp; dạng bài tập tính toán cần nhớ
                </h2>
              </div>
              <ul className="mt-4 space-y-2.5">
                {exam.formulas.map((f, idx) => (
                  <li
                    key={idx}
                    className={`flex items-start gap-2.5 rounded-xl p-3 text-sm ${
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
        <div className="space-y-5">
          {essayList.map((q) => {
            const isRevealed = Boolean(revealedEssays[q.id]);
            const isBookmarked = bookmarkIds.includes(q.id);

            return (
              <article
                key={q.id}
                className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs dark:border-slate-800 dark:bg-slate-900"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="text-sm leading-relaxed text-slate-900 dark:text-white sm:text-base">
                    <span className="mr-2 rounded-lg bg-emerald-100 px-2.5 py-0.5 text-xs font-extrabold text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300">
                      Câu {q.number}
                    </span>
                    <span className="font-semibold">{q.prompt}</span>
                  </div>
                  <button
                    onClick={() => onToggleBookmark(q.id)}
                    className={`shrink-0 rounded-lg p-1.5 transition ${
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
                      className="inline-flex items-center gap-2 rounded-xl border border-emerald-300 bg-emerald-50 px-3.5 py-2 text-xs font-bold text-emerald-800 transition hover:bg-emerald-100 dark:border-emerald-800 dark:bg-emerald-950/50 dark:text-emerald-300"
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
                      <div className="mt-3 rounded-xl border border-emerald-200 bg-emerald-50/50 p-4 dark:border-emerald-900/60 dark:bg-emerald-950/20">
                        <div className="mb-2 flex items-center gap-1.5 text-xs font-bold uppercase tracking-wide text-emerald-700 dark:text-emerald-400">
                          <HelpCircle className="h-3.5 w-3.5" />
                          Gợi ý đáp án
                        </div>
                        <ul className="space-y-2 text-sm leading-relaxed text-slate-800 dark:text-slate-200">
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
  );
}
