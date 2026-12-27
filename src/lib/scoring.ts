import type {
  ActiveMockSession,
  Exam,
  McqQuestion,
  MockExamConfig,
  MockScoreResult,
  TrueFalseQuestion,
} from '../types/exam';

export function shuffleArray<T>(items: T[]): T[] {
  const arr = [...items];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

/**
 * Shuffles A/B/C/D options while keeping labels A, B, C, D in order
 * and updating `answer` to match the new label of the correct option.
 */
export function shuffleMcqOptions(q: McqQuestion): McqQuestion {
  const labels = ['A', 'B', 'C', 'D'];
  const correctText = q.options.find((o) => o.label === q.answer)?.text;
  const shuffled = shuffleArray(q.options);
  let newAnswer = q.answer;

  const newOptions = shuffled.map((opt, idx) => {
    const newLabel = labels[idx] || opt.label;
    if (correctText !== undefined && opt.text === correctText) {
      newAnswer = newLabel;
    }
    return {
      label: newLabel,
      text: opt.text,
    };
  });

  return {
    ...q,
    options: newOptions,
    answer: newAnswer,
  };
}

export function buildMockSession(exam: Exam, config: MockExamConfig): ActiveMockSession {
  const availableMcq = exam.mcq.filter((q) => Boolean(q.answer));
  const availableTf = exam.trueFalse.filter((q) =>
    q.statements.every((s) => typeof s.answer === 'boolean')
  );

  let selectedMcq = config.shuffleQuestions ? shuffleArray(availableMcq) : [...availableMcq];
  if (config.mode === 'standard' && config.mcqCount < selectedMcq.length) {
    selectedMcq = selectedMcq.slice(0, config.mcqCount);
  }
  if (config.shuffleOptions) {
    selectedMcq = selectedMcq.map(shuffleMcqOptions);
  }

  let selectedTf: TrueFalseQuestion[] = config.shuffleQuestions
    ? shuffleArray(availableTf)
    : [...availableTf];
  if (config.mode === 'standard' && config.tfCount < selectedTf.length) {
    selectedTf = selectedTf.slice(0, config.tfCount);
  }

  const durationSeconds = config.durationMinutes * 60;

  return {
    sessionId: `${exam.id}-${Date.now()}`,
    subjectId: exam.subjectId,
    examId: exam.id,
    examTitle: exam.title,
    startedAt: Date.now(),
    durationSeconds,
    remainingSeconds: durationSeconds,
    mcqQuestions: selectedMcq,
    tfQuestions: selectedTf,
    mcqAnswers: {},
    tfAnswers: {},
    flaggedIds: [],
  };
}

/**
 * GDPT 2018 True/False progressive scoring per question:
 * 0 correct -> 0.00
 * 1 correct -> 0.10
 * 2 correct -> 0.25
 * 3 correct -> 0.50
 * 4 correct -> 1.00
 */
export function getTrueFalseQuestionPoints(correctStatements: number): number {
  switch (correctStatements) {
    case 1:
      return 0.1;
    case 2:
      return 0.25;
    case 3:
      return 0.5;
    case 4:
      return 1.0;
    default:
      return 0;
  }
}

export function scoreMockSession(session: ActiveMockSession): MockScoreResult {
  const mcqTotal = session.mcqQuestions.length;
  const tfTotal = session.tfQuestions.length;

  let mcqCorrect = 0;
  const wrongQuestionIds: string[] = [];

  for (const q of session.mcqQuestions) {
    const chosen = session.mcqAnswers[q.id];
    if (chosen && q.answer && chosen === q.answer) {
      mcqCorrect++;
    } else {
      wrongQuestionIds.push(q.id);
    }
  }

  let tfRawPoints = 0;
  let tfFullCorrect = 0;
  const tfBreakdown: Record<string, { correctStatements: number; points: number }> = {};

  for (const q of session.tfQuestions) {
    const userSt = session.tfAnswers[q.id] || {};
    let correctCount = 0;
    for (const st of q.statements) {
      if (typeof userSt[st.label] === 'boolean' && userSt[st.label] === st.answer) {
        correctCount++;
      }
    }
    const pts = getTrueFalseQuestionPoints(correctCount);
    tfRawPoints += pts;
    if (correctCount === q.statements.length) {
      tfFullCorrect++;
    } else {
      wrongQuestionIds.push(q.id);
    }
    tfBreakdown[q.id] = { correctStatements: correctCount, points: pts };
  }

  // Scale scoring cleanly to a 10-point scale (GDPT 2018)
  // If both MCQ and TF exist: TF is 1.0 pt/question (e.g. 4 questions = 4.0 pts), MCQ takes remaining (6.0 pts)
  // If only MCQ exists: MCQ scales to 10.0 pts
  // If only TF exists: TF scales to 10.0 pts
  const maxScore = 10;
  let tfMaxScore = 0;
  let mcqMaxScore = 0;
  let tfScore = 0;
  let mcqScore = 0;

  if (mcqTotal > 0 && tfTotal > 0) {
    tfMaxScore = Math.min(tfTotal * 1.0, 4.0);
    mcqMaxScore = maxScore - tfMaxScore;
    tfScore = tfTotal > 0 ? (tfRawPoints / tfTotal) * tfMaxScore : 0;
    mcqScore = mcqTotal > 0 ? (mcqCorrect / mcqTotal) * mcqMaxScore : 0;
  } else if (mcqTotal > 0) {
    mcqMaxScore = maxScore;
    mcqScore = (mcqCorrect / mcqTotal) * maxScore;
  } else if (tfTotal > 0) {
    tfMaxScore = maxScore;
    tfScore = (tfRawPoints / tfTotal) * maxScore;
  }

  const round2 = (n: number) => Math.round(n * 100) / 100;

  return {
    totalScore: round2(mcqScore + tfScore),
    maxScore,
    mcqScore: round2(mcqScore),
    mcqMaxScore: round2(mcqMaxScore),
    mcqCorrect,
    mcqTotal,
    tfScore: round2(tfScore),
    tfMaxScore: round2(tfMaxScore),
    tfFullCorrect,
    tfTotal,
    tfBreakdown,
    wrongQuestionIds,
  };
}

export function formatDuration(seconds: number): string {
  const clamped = Math.max(0, Math.floor(seconds));
  const mins = Math.floor(clamped / 60);
  const secs = clamped % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}
