import { ReadingStory } from '../types';

export interface SavedStory {
  id: string;
  savedAt: number;
  story: ReadingStory;
}

const BASE_KEY = 'wordingo_saved_stories';
const MAX_SAVED = 30;

const keyFor = (userId?: string) => `${BASE_KEY}_${userId || 'guest'}`;

export const getSavedStories = (userId?: string): SavedStory[] => {
  try {
    const raw = localStorage.getItem(keyFor(userId));
    return raw ? (JSON.parse(raw) as SavedStory[]) : [];
  } catch {
    return [];
  }
};

const write = (list: SavedStory[], userId?: string) => {
  try {
    localStorage.setItem(keyFor(userId), JSON.stringify(list));
  } catch (e) {
    console.error('Could not save stories', e);
  }
};

// Aynı hikaye (başlık + ilk paragraf) ikinci kez kaydedilmez
const sameStory = (a: ReadingStory, b: ReadingStory) =>
  a.title === b.title && a.paragraphs[0] === b.paragraphs[0];

export const findSavedStory = (story: ReadingStory, userId?: string): SavedStory | undefined =>
  getSavedStories(userId).find((s) => sameStory(s.story, story));

export const saveStory = (story: ReadingStory, userId?: string): SavedStory[] => {
  const list = getSavedStories(userId);
  if (list.some((s) => sameStory(s.story, story))) return list;
  const next = [
    { id: Math.random().toString(36).slice(2, 9), savedAt: Date.now(), story },
    ...list,
  ].slice(0, MAX_SAVED);
  write(next, userId);
  return next;
};

export const deleteSavedStory = (id: string, userId?: string): SavedStory[] => {
  const next = getSavedStories(userId).filter((s) => s.id !== id);
  write(next, userId);
  return next;
};
