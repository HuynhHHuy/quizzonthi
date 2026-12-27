import type { ActiveMockSession, ExamAttemptSummary } from '../types/exam';

const STORAGE_PREFIX = 'thpt_caibe_k10_v1_';

const KEYS = {
  history: `${STORAGE_PREFIX}history`,
  wrong: `${STORAGE_PREFIX}wrong`,
  bookmarks: `${STORAGE_PREFIX}bookmarks`,
  inProgress: `${STORAGE_PREFIX}in_progress`,
  theme: `${STORAGE_PREFIX}theme`,
};

function safeRead<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function safeWrite<T>(key: string, value: T): void {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Ignore quota errors
  }
}

// Theme
export function getSavedTheme(): 'light' | 'dark' {
  try {
    const val = localStorage.getItem(KEYS.theme);
    if (val === 'dark' || val === 'light') return val;
    return window.matchMedia?.('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
  } catch {
    return 'light';
  }
}

export function saveTheme(theme: 'light' | 'dark'): void {
  try {
    localStorage.setItem(KEYS.theme, theme);
  } catch {
    // Ignore
  }
}

// History
export function getHistory(): ExamAttemptSummary[] {
  return safeRead<ExamAttemptSummary[]>(KEYS.history, []);
}

export function addHistoryAttempt(attempt: ExamAttemptSummary): ExamAttemptSummary[] {
  const list = [attempt, ...getHistory()].slice(0, 50);
  safeWrite(KEYS.history, list);
  return list;
}

export function clearSubjectHistory(subjectId: string): ExamAttemptSummary[] {
  const list = getHistory().filter((h) => h.subjectId !== subjectId);
  safeWrite(KEYS.history, list);
  return list;
}

// Wrong questions per subject: Record<subjectId, string[]>
export function getAllWrongQuestions(): Record<string, string[]> {
  return safeRead<Record<string, string[]>>(KEYS.wrong, {});
}

export function getWrongQuestions(subjectId: string): string[] {
  return getAllWrongQuestions()[subjectId] || [];
}

export function addWrongQuestions(subjectId: string, questionIds: string[]): string[] {
  const all = getAllWrongQuestions();
  const merged = Array.from(new Set([...(all[subjectId] || []), ...questionIds]));
  all[subjectId] = merged;
  safeWrite(KEYS.wrong, all);
  return merged;
}

export function removeWrongQuestion(subjectId: string, questionId: string): string[] {
  const all = getAllWrongQuestions();
  const updated = (all[subjectId] || []).filter((id) => id !== questionId);
  all[subjectId] = updated;
  safeWrite(KEYS.wrong, all);
  return updated;
}

// Bookmarks per subject: Record<subjectId, string[]>
export function getAllBookmarks(): Record<string, string[]> {
  return safeRead<Record<string, string[]>>(KEYS.bookmarks, {});
}

export function getBookmarks(subjectId: string): string[] {
  return getAllBookmarks()[subjectId] || [];
}

export function toggleBookmark(subjectId: string, questionId: string): string[] {
  const all = getAllBookmarks();
  const current = all[subjectId] || [];
  const exists = current.includes(questionId);
  const updated = exists ? current.filter((id) => id !== questionId) : [...current, questionId];
  all[subjectId] = updated;
  safeWrite(KEYS.bookmarks, all);
  return updated;
}

// In-progress mock exam
export function getInProgressSession(): ActiveMockSession | null {
  return safeRead<ActiveMockSession | null>(KEYS.inProgress, null);
}

export function saveInProgressSession(session: ActiveMockSession | null): void {
  if (!session) {
    try {
      localStorage.removeItem(KEYS.inProgress);
    } catch {
      // Ignore
    }
    return;
  }
  safeWrite(KEYS.inProgress, session);
}
