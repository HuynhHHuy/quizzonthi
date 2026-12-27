import rawData from '../generated/exams.json';
import type { ExamDatabase, Subject, Exam } from '../types/exam';

export const examDb = rawData as ExamDatabase;

export function getSubjects(): Subject[] {
  return examDb.subjects;
}

export function getSubjectById(subjectId: string): Subject | undefined {
  return examDb.subjects.find((s) => s.id === subjectId);
}

export function getExamById(subjectId: string, examId: string): Exam | undefined {
  const subject = getSubjectById(subjectId);
  return subject?.exams.find((e) => e.id === examId);
}
