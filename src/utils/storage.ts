import type { StudyHistoryItem } from '../types';

const STORAGE_KEY = 'ai_study_assistant_history_v1';
const MAX_ITEMS = 25;

export function loadStudyHistory(): StudyHistoryItem[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function saveStudyHistoryItem(item: Omit<StudyHistoryItem, 'id' | 'createdAt'>): StudyHistoryItem[] {
  const current = loadStudyHistory();
  const nextItem: StudyHistoryItem = {
    ...item,
    id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    createdAt: Date.now(),
  };
  const updated = [nextItem, ...current].slice(0, MAX_ITEMS);
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
  } catch {
    // Ignore storage quota errors
  }
  return updated;
}

export function clearStudyHistory(): StudyHistoryItem[] {
  try {
    localStorage.removeItem(STORAGE_KEY);
  } catch {
    // Ignore
  }
  return [];
}
