import type { SavedStoryRecord } from '../types/story';

const STORAGE_KEY = 'storysphere_library_v1';

export function loadStoryLibrary(): SavedStoryRecord[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function saveStoryRecord(record: SavedStoryRecord): SavedStoryRecord[] {
  const existing = loadStoryLibrary();
  const filtered = existing.filter((item) => item.id !== record.id);
  const next = [record, ...filtered].slice(0, 40);
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
  } catch {
    // Ignore quota errors cleanly
  }
  return next;
}

export function deleteStoryRecord(id: string): SavedStoryRecord[] {
  const next = loadStoryLibrary().filter((item) => item.id !== id);
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
  } catch {
    // Ignore storage error
  }
  return next;
}
