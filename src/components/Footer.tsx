import type { Subject } from '../types/exam';

interface FooterProps {
  subjects: Subject[];
  onGoHome: () => void;
  onSelectExam: (subjectId: string, examId: string) => void;
  onQuickPractice: (subjectId: string, examId: string) => void;
}

export function Footer({
  subjects,
  onGoHome,
  onSelectExam,
  onQuickPractice,
}: FooterProps) {
  const firstReadySubject = subjects.find((s) => s.exams.length > 0);
  const firstReadyExam = firstReadySubject?.exams[0];

  const sortedSubjects = [...subjects].sort((a, b) => {
    const aReady = a.exams.length > 0 ? 1 : 0;
    const bReady = b.exams.length > 0 ? 1 : 0;
    if (aReady !== bReady) return bReady - aReady;
    return a.name.localeCompare(b.name, 'vi');
  });

  return (
    <footer className="mt-12 border-t border-[var(--line)] bg-[var(--sheet)] text-[var(--ink)]">
      <div className="mx-auto max-w-4xl px-4 py-8 sm:px-6 sm:py-10">
        <div className="grid gap-8 sm:grid-cols-[1.3fr_1fr_0.8fr]">
          {/* School Identity & Primary Action */}
          <div>
            <div className="flex items-center gap-3">
              <img
                src="/logo-thpt-caibe.jpg"
                alt="Logo Trường THPT Cái Bè"
                width={40}
                height={40}
                className="h-10 w-10 shrink-0 rounded-full border border-[var(--line)] bg-white object-cover"
              />
              <div>
                <p className="text-base font-semibold tracking-tight text-[var(--ink)]">
                  Trường THPT Cái Bè
                </p>
                <p className="text-xs text-[var(--ink-muted)]">Cổng ôn thi cuối kì</p>
              </div>
            </div>

            <p className="mt-3 max-w-[34ch] text-sm leading-relaxed text-[var(--ink-muted)]">
              Luyện đề cương và thi thử trực tiếp trên điện thoại, lưu tiến độ ngay trên thiết bị.
            </p>

            {firstReadySubject && firstReadyExam && (
              <button
                type="button"
                onClick={() => onSelectExam(firstReadySubject.id, firstReadyExam.id)}
                className="ts-button mt-4 text-sm"
              >
                Bắt đầu ôn tập
              </button>
            )}
          </div>

          {/* Subjects Column — compact 2-col on mobile so footer stays concise */}
          <div>
            <h2 className="text-sm font-semibold text-[var(--ink)]">Môn ôn thi</h2>
            <ul className="mt-3 grid grid-cols-2 gap-x-4 gap-y-2 text-sm sm:grid-cols-1">
              {sortedSubjects.map((sub) => {
                const exam = sub.exams[0];
                if (!exam) {
                  return (
                    <li key={sub.id} className="text-[var(--ink-muted)]/65">
                      {sub.shortName}
                    </li>
                  );
                }
                return (
                  <li key={sub.id}>
                    <button
                      type="button"
                      onClick={() => onSelectExam(sub.id, exam.id)}
                      className="text-left font-medium text-[var(--ink)] transition hover:text-[var(--accent)]"
                    >
                      {sub.shortName}
                    </button>
                  </li>
                );
              })}
            </ul>
          </div>

          {/* Quick Navigation Column */}
          <div>
            <h2 className="text-sm font-semibold text-[var(--ink)]">Điều hướng</h2>
            <ul className="mt-3 space-y-2 text-sm">
              <li>
                <button
                  type="button"
                  onClick={onGoHome}
                  className="text-left text-[var(--ink-muted)] transition hover:text-[var(--ink)]"
                >
                  Trang chủ
                </button>
              </li>
              {firstReadySubject && firstReadyExam && (
                <>
                  <li>
                    <button
                      type="button"
                      onClick={() => onQuickPractice(firstReadySubject.id, firstReadyExam.id)}
                      className="text-left text-[var(--ink-muted)] transition hover:text-[var(--ink)]"
                    >
                      Ôn tập tự do
                    </button>
                  </li>
                  <li>
                    <button
                      type="button"
                      onClick={() => onSelectExam(firstReadySubject.id, firstReadyExam.id)}
                      className="text-left text-[var(--ink-muted)] transition hover:text-[var(--ink)]"
                    >
                      Thi thử tính giờ
                    </button>
                  </li>
                </>
              )}
            </ul>
          </div>
        </div>

        {/* Bottom Hairline */}
        <div className="mt-8 flex flex-col gap-1 border-t border-[var(--line)] pt-5 text-xs text-[var(--ink-muted)] sm:flex-row sm:items-center sm:justify-between">
          <span>© {new Date().getFullYear()} Trường THPT Cái Bè</span>
          <span>Ôn thi cuối kì</span>
        </div>
      </div>
    </footer>
  );
}
