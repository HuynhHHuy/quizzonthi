export interface McqOption {
  label: string; // 'A' | 'B' | 'C' | 'D'
  text: string;
}

export interface McqQuestion {
  id: string;
  number: number;
  prompt: string;
  options: McqOption[];
  answer: string | null;
  explanation: string;
  tables?: string[][][];
}

export interface TrueFalseStatement {
  label: string; // 'a' | 'b' | 'c' | 'd'
  text: string;
  answer: boolean | null;
  explanation: string;
}

export interface TrueFalseQuestion {
  id: string;
  number: number;
  prompt: string;
  passage: string[];
  statements: TrueFalseStatement[];
  tables?: string[][][];
}

export interface ShortAnswerQuestion {
  id: string;
  number: number;
  prompt: string;
  answer: string;
  explanation: string;
}

export interface EssayQuestion {
  id: string;
  number: number;
  prompt: string;
  tableTitle: string;
  tables: string[][][];
  subPrompt: string;
  hints: string[];
}

export interface ExamStats {
  mcqCount: number;
  trueFalseCount: number;
  shortAnswerCount: number;
  formulaCount: number;
  essayCount: number;
  answeredMcqCount: number;
  answeredTfCount: number;
}

export interface Exam {
  id: string;
  subjectId: string;
  title: string;
  sourceFile: string;
  defaultDurationMinutes: number;
  mcq: McqQuestion[];
  trueFalse: TrueFalseQuestion[];
  shortAnswer: ShortAnswerQuestion[];
  formulas: string[];
  essay: EssayQuestion[];
  stats: ExamStats;
}

export interface Subject {
  id: string;
  name: string;
  shortName: string;
  description: string;
  icon: string;
  accent: string;
  exams: Exam[];
}

export interface ExamDatabase {
  generatedAt: string;
  schoolName: string;
  grade: string;
  subjects: Subject[];
}

export interface MockExamConfig {
  mode: 'standard' | 'full';
  mcqCount: number;
  tfCount: number;
  durationMinutes: number;
  shuffleQuestions: boolean;
  shuffleOptions: boolean;
}

export interface ActiveMockSession {
  sessionId: string;
  subjectId: string;
  examId: string;
  examTitle: string;
  startedAt: number;
  durationSeconds: number;
  remainingSeconds: number;
  mcqQuestions: McqQuestion[];
  tfQuestions: TrueFalseQuestion[];
  mcqAnswers: Record<string, string>; // questionId -> chosen label
  tfAnswers: Record<string, Record<string, boolean>>; // questionId -> { a: true, ... }
  flaggedIds: string[];
}

export interface ExamAttemptSummary {
  id: string;
  subjectId: string;
  subjectName: string;
  examId: string;
  examTitle: string;
  completedAt: number;
  elapsedSeconds: number;
  totalScore: number; // scale 0..10
  maxScore: number;
  mcqCorrect: number;
  mcqTotal: number;
  mcqScore: number;
  mcqMaxScore: number;
  tfPoints: number;
  tfMaxPoints: number;
  tfFullCorrect: number;
  tfTotal: number;
  wrongQuestionIds: string[];
  session?: ActiveMockSession;
  result?: MockScoreResult;
}

export interface MockScoreResult {
  totalScore: number;
  maxScore: number;
  mcqScore: number;
  mcqMaxScore: number;
  mcqCorrect: number;
  mcqTotal: number;
  tfScore: number;
  tfMaxScore: number;
  tfFullCorrect: number;
  tfTotal: number;
  tfBreakdown: Record<string, { correctStatements: number; points: number }>;
  wrongQuestionIds: string[];
}
