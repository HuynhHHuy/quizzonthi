import { useCallback, useEffect, useState } from 'react';
import type {
  ActiveMockSession,
  ExamAttemptSummary,
  MockExamConfig,
  MockScoreResult,
} from './types/exam';
import { getExamById, getSubjectById, getSubjects } from './lib/data';
import { buildMockSession, scoreMockSession } from './lib/scoring';
import {
  addHistoryAttempt,
  addWrongQuestions,
  clearSubjectHistory,
  getAllBookmarks,
  getAllWrongQuestions,
  getHistory,
  getInProgressSession,
  getSavedTheme,
  removeWrongQuestion,
  saveInProgressSession,
  saveTheme,
  toggleBookmark,
} from './lib/storage';
import { Navbar } from './components/Navbar';
import { HomePage } from './components/HomePage';
import { SubjectPage } from './components/SubjectPage';
import { PracticeView } from './components/PracticeView';
import { MockExamView } from './components/MockExamView';
import { ResultView } from './components/ResultView';

type ViewState =
  | { type: 'home' }
  | { type: 'subject'; subjectId: string; examId: string }
  | { type: 'practice'; subjectId: string; examId: string; filter: 'all' | 'wrong' | 'bookmarks' }
  | { type: 'mock'; session: ActiveMockSession; lastConfig?: MockExamConfig }
  | {
      type: 'result';
      session: ActiveMockSession;
      result: MockScoreResult;
      elapsedSeconds: number;
      lastConfig?: MockExamConfig;
    };

export function App() {
  const subjects = getSubjects();
  const [theme, setTheme] = useState<'light' | 'dark'>(() => getSavedTheme());
  const [view, setView] = useState<ViewState>({ type: 'home' });

  const [history, setHistory] = useState<ExamAttemptSummary[]>(() => getHistory());
  const [wrongBySubject, setWrongBySubject] = useState<Record<string, string[]>>(() =>
    getAllWrongQuestions()
  );
  const [bookmarksBySubject, setBookmarksBySubject] = useState<Record<string, string[]>>(() =>
    getAllBookmarks()
  );
  const [inProgress, setInProgress] = useState<ActiveMockSession | null>(() =>
    getInProgressSession()
  );

  useEffect(() => {
    const root = document.documentElement;
    if (theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    saveTheme(theme);
  }, [theme]);

  const handleToggleTheme = () => {
    setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'));
  };

  const handleGoHome = () => {
    setView({ type: 'home' });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSelectSubject = (subjectId: string) => {
    const subject = getSubjectById(subjectId);
    if (!subject || subject.exams.length === 0) return;
    setView({ type: 'subject', subjectId, examId: subject.exams[0].id });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleToggleBookmark = (subjectId: string, questionId: string) => {
    const updated = toggleBookmark(subjectId, questionId);
    setBookmarksBySubject((prev) => ({ ...prev, [subjectId]: updated }));
  };

  const handleRecordWrong = (subjectId: string, questionId: string) => {
    const updated = addWrongQuestions(subjectId, [questionId]);
    setWrongBySubject((prev) => ({ ...prev, [subjectId]: updated }));
  };

  const handleRemoveWrong = (subjectId: string, questionId: string) => {
    const updated = removeWrongQuestion(subjectId, questionId);
    setWrongBySubject((prev) => ({ ...prev, [subjectId]: updated }));
  };

  const handleStartMock = (subjectId: string, examId: string, config: MockExamConfig) => {
    const exam = getExamById(subjectId, examId);
    if (!exam) return;
    const session = buildMockSession(exam, config);
    saveInProgressSession(session);
    setInProgress(session);
    setView({ type: 'mock', session, lastConfig: config });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleUpdateMockSession = useCallback((updated: ActiveMockSession) => {
    saveInProgressSession(updated);
    setInProgress(updated);
    setView((prev) => (prev.type === 'mock' ? { ...prev, session: updated } : prev));
  }, []);

  const handleSubmitMock = useCallback(
    (finalSession: ActiveMockSession, lastConfig?: MockExamConfig) => {
      const result = scoreMockSession(finalSession);
      const elapsedSeconds = Math.max(
        1,
        finalSession.durationSeconds - finalSession.remainingSeconds
      );
      const subject = getSubjectById(finalSession.subjectId);

      // Clear saved in-progress session
      saveInProgressSession(null);
      setInProgress(null);

      // Record wrong questions for future review
      if (result.wrongQuestionIds.length > 0) {
        const updatedWrong = addWrongQuestions(finalSession.subjectId, result.wrongQuestionIds);
        setWrongBySubject((prev) => ({ ...prev, [finalSession.subjectId]: updatedWrong }));
      }

      // Save to history
      const summary: ExamAttemptSummary = {
        id: finalSession.sessionId,
        subjectId: finalSession.subjectId,
        subjectName: subject?.name || finalSession.subjectId,
        examId: finalSession.examId,
        examTitle: finalSession.examTitle,
        completedAt: Date.now(),
        elapsedSeconds,
        totalScore: result.totalScore,
        maxScore: result.maxScore,
        mcqCorrect: result.mcqCorrect,
        mcqTotal: result.mcqTotal,
        mcqScore: result.mcqScore,
        mcqMaxScore: result.mcqMaxScore,
        tfPoints: result.tfScore,
        tfMaxPoints: result.tfMaxScore,
        tfFullCorrect: result.tfFullCorrect,
        tfTotal: result.tfTotal,
        wrongQuestionIds: result.wrongQuestionIds,
      };
      setHistory(addHistoryAttempt(summary));

      setView({
        type: 'result',
        session: finalSession,
        result,
        elapsedSeconds,
        lastConfig,
      });
      window.scrollTo({ top: 0, behavior: 'smooth' });
    },
    []
  );

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 transition-colors dark:bg-slate-950 dark:text-slate-100">
      <Navbar
        theme={theme}
        onToggleTheme={handleToggleTheme}
        onGoHome={handleGoHome}
        showHomeButton={view.type !== 'home'}
      />

      {view.type === 'home' && (
        <HomePage
          subjects={subjects}
          history={history}
          wrongBySubject={wrongBySubject}
          bookmarksBySubject={bookmarksBySubject}
          inProgress={inProgress}
          onSelectSubject={handleSelectSubject}
          onResumeSession={() => {
            if (inProgress) {
              setView({ type: 'mock', session: inProgress });
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }
          }}
          onDiscardSession={() => {
            saveInProgressSession(null);
            setInProgress(null);
          }}
        />
      )}

      {view.type === 'subject' && (() => {
        const subject = getSubjectById(view.subjectId);
        if (!subject) return null;
        return (
          <SubjectPage
            subject={subject}
            selectedExamId={view.examId}
            onSelectExam={(examId) => setView({ type: 'subject', subjectId: subject.id, examId })}
            wrongIds={wrongBySubject[subject.id] || []}
            bookmarkIds={bookmarksBySubject[subject.id] || []}
            history={history.filter((h) => h.subjectId === subject.id)}
            onClearHistory={() => setHistory(clearSubjectHistory(subject.id))}
            onStartPractice={(filter) => {
              setView({ type: 'practice', subjectId: subject.id, examId: view.examId, filter });
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            onStartMock={(config) => handleStartMock(subject.id, view.examId, config)}
            onBack={handleGoHome}
          />
        );
      })()}

      {view.type === 'practice' && (() => {
        const subject = getSubjectById(view.subjectId);
        const exam = getExamById(view.subjectId, view.examId);
        if (!subject || !exam) return null;
        return (
          <PracticeView
            subject={subject}
            exam={exam}
            filter={view.filter}
            wrongIds={wrongBySubject[subject.id] || []}
            bookmarkIds={bookmarksBySubject[subject.id] || []}
            onToggleBookmark={(qId) => handleToggleBookmark(subject.id, qId)}
            onRecordWrong={(qId) => handleRecordWrong(subject.id, qId)}
            onRemoveWrong={(qId) => handleRemoveWrong(subject.id, qId)}
            onBack={() =>
              setView({ type: 'subject', subjectId: subject.id, examId: exam.id })
            }
          />
        );
      })()}

      {view.type === 'mock' && (
        <MockExamView
          session={view.session}
          onUpdateSession={handleUpdateMockSession}
          onSubmit={(finalSession) => handleSubmitMock(finalSession, view.lastConfig)}
          onExit={() =>
            setView({
              type: 'subject',
              subjectId: view.session.subjectId,
              examId: view.session.examId,
            })
          }
        />
      )}

      {view.type === 'result' && (
        <ResultView
          session={view.session}
          result={view.result}
          elapsedSeconds={view.elapsedSeconds}
          bookmarkIds={bookmarksBySubject[view.session.subjectId] || []}
          onToggleBookmark={(qId) => handleToggleBookmark(view.session.subjectId, qId)}
          onRetry={() => {
            const config: MockExamConfig = view.lastConfig || {
              mode: 'standard',
              mcqCount: 18,
              tfCount: 4,
              durationMinutes: 45,
              shuffleQuestions: true,
              shuffleOptions: true,
            };
            handleStartMock(view.session.subjectId, view.session.examId, config);
          }}
          onBackToSubject={() =>
            setView({
              type: 'subject',
              subjectId: view.session.subjectId,
              examId: view.session.examId,
            })
          }
        />
      )}

      {view.type !== 'practice' && view.type !== 'mock' && (
        <footer className="mt-10 border-t border-slate-200/80 py-6 text-center text-xs text-slate-500 dark:border-slate-800 dark:text-slate-400">
          <p className="font-semibold text-slate-700 dark:text-slate-300">
            Cổng Ôn Thi Cuối Kì Khối 10 — Trường THPT Cái Bè
          </p>
          <p className="mt-1">
            Tiến độ học tập được lưu trực tiếp trên trình duyệt • Không cần tài khoản
          </p>
        </footer>
      )}
    </div>
  );
}

export default App;
