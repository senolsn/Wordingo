export type ActivityType =
  | 'quiz'
  | 'flashcard'
  | 'grammar'
  | 'vocabulary'
  | 'irregular'
  | 'phrasal'
  | 'reading'
  | 'duel';

export interface ActivitySession {
  id: string;
  type: ActivityType;
  title: string;
  wordsCount: number;
  minutes: number;
  groupCompleted?: boolean;
  timestamp: number;
}

export interface DayActivity {
  date: string; // 'YYYY-MM-DD'
  studyMinutes: number;
  wordsPracticed: number;
  groupsCompleted: number;
  sessions: ActivitySession[];
}

export type ActivityHistory = Record<string, DayActivity>;

const BASE_STORAGE_KEY = 'wordingo_activity_history';

export const getStorageKey = (userId?: string): string => {
  return userId ? `${BASE_STORAGE_KEY}_${userId}` : `${BASE_STORAGE_KEY}_guest`;
};

/**
 * Format a Date to local 'YYYY-MM-DD' string
 */
export const formatDateKey = (date: Date = new Date()): string => {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
};

/**
 * Parse 'YYYY-MM-DD' to Date object at local midnight
 */
export const parseDateKey = (dateKey: string): Date => {
  const [y, m, d] = dateKey.split('-').map(Number);
  return new Date(y, m - 1, d);
};

const generateId = () => Math.random().toString(36).substring(2, 9);

/**
 * Get all activity history from localStorage
 */
export const getActivityHistory = (userId?: string): ActivityHistory => {
  try {
    const raw = localStorage.getItem(getStorageKey(userId));
    if (!raw) return {};
    return JSON.parse(raw) as ActivityHistory;
  } catch (e) {
    console.error('Error loading activity history:', e);
    return {};
  }
};

/**
 * Save activity history to localStorage and broadcast change event
 */
export const saveActivityHistory = (history: ActivityHistory, userId?: string): void => {
  try {
    localStorage.setItem(getStorageKey(userId), JSON.stringify(history));
    window.dispatchEvent(
      new CustomEvent('wordingo-activity-updated', {
        detail: { history, userId },
      })
    );
  } catch (e) {
    console.error('Error saving activity history:', e);
  }
};

/**
 * Get a specific day's activity
 */
export const getDayActivity = (dateKey: string, userId?: string): DayActivity => {
  const history = getActivityHistory(userId);
  return (
    history[dateKey] || {
      date: dateKey,
      studyMinutes: 0,
      wordsPracticed: 0,
      groupsCompleted: 0,
      sessions: [],
    }
  );
};

/**
 * Record a new activity session for today (or custom date)
 */
export const recordActivity = (
  params: {
    type: ActivityType;
    title: string;
    wordsCount?: number;
    minutes?: number;
    groupCompleted?: boolean;
    date?: string;
  },
  userId?: string
): DayActivity => {
  const dateKey = params.date || formatDateKey();
  const history = getActivityHistory(userId);
  const existing = history[dateKey] || {
    date: dateKey,
    studyMinutes: 0,
    wordsPracticed: 0,
    groupsCompleted: 0,
    sessions: [],
  };

  const minutes = Math.max(1, params.minutes ?? 1);
  const wordsCount = Math.max(0, params.wordsCount ?? 0);
  const groupCompleted = !!params.groupCompleted;

  const newSession: ActivitySession = {
    id: generateId(),
    type: params.type,
    title: params.title,
    wordsCount,
    minutes,
    groupCompleted,
    timestamp: Date.now(),
  };

  const updatedDay: DayActivity = {
    ...existing,
    studyMinutes: existing.studyMinutes + minutes,
    wordsPracticed: existing.wordsPracticed + wordsCount,
    groupsCompleted: existing.groupsCompleted + (groupCompleted ? 1 : 0),
    sessions: [newSession, ...existing.sessions],
  };

  history[dateKey] = updatedDay;
  saveActivityHistory(history, userId);
  return updatedDay;
};

/**
 * Eski sürümlerde, seri (streak) günleri için sahte "14:00" çalışma kayıtları
 * otomatik üretiliyordu (bugün dahil). Bu kayıtları temizler; gerçek kayıtlara
 * dokunmaz (gerçek kayıtlar Date.now() zaman damgası taşır, tam 14:00:00.000 olmaz).
 */
export const purgeSeededActivity = (userId?: string): void => {
  const history = getActivityHistory(userId);
  let changed = false;

  Object.keys(history).forEach((key) => {
    const day = history[key];
    const fakeTs = parseDateKey(key).getTime() + 14 * 3600 * 1000;
    const real = day.sessions.filter((s) => s.timestamp !== fakeTs);
    if (real.length === day.sessions.length) return;

    changed = true;
    if (real.length === 0) {
      delete history[key];
    } else {
      history[key] = {
        ...day,
        sessions: real,
        studyMinutes: real.reduce((n, s) => n + s.minutes, 0),
        wordsPracticed: real.reduce((n, s) => n + s.wordsCount, 0),
        groupsCompleted: real.filter((s) => s.groupCompleted).length,
      };
    }
  });

  if (changed) saveActivityHistory(history, userId);
};

/**
 * Seri (streak) hâlâ geçerli mi? Sunucudaki `streak_days` değeri yalnızca çalışma
 * kaydedildiğinde güncellendiği için, kullanıcı bir gün atlayınca eski sayı ekranda
 * kalıyordu. Bu fonksiyon gösterilecek güncel seriyi hesaplar:
 *  - Son çalışma bugün veya dün ise seri sürer.
 *  - Daha eskiyse (en az bir tam gün atlanmışsa) seri 0'dır.
 * Sunucu tarihi UTC olabileceği için 2 gün farkta, bu cihazdaki kayıtlarda bugün/dün
 * çalışma varsa seri korunur (gece 00:00-03:00 arası saat dilimi kayması).
 */
export const getEffectiveStreak = (
  streakDays: number | null | undefined,
  lastActiveDate: string | null | undefined,
  userId?: string,
  now: Date = new Date()
): number => {
  const streak = streakDays ?? 0;
  if (streak <= 0) return 0;
  if (!lastActiveDate) return streak; // Tarih bilinmiyorsa sunucu değerine güven

  const last = parseDateKey(String(lastActiveDate).slice(0, 10));
  if (Number.isNaN(last.getTime())) return streak;

  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const daysSince = Math.round((today.getTime() - last.getTime()) / 86400000);
  if (daysSince <= 1) return streak;

  if (daysSince === 2) {
    const history = getActivityHistory(userId);
    const yesterday = new Date(today);
    yesterday.setDate(yesterday.getDate() - 1);
    const hasWork = (key: string) => (history[key]?.sessions?.length || 0) > 0;
    if (hasWork(formatDateKey(today)) || hasWork(formatDateKey(yesterday))) return streak;
  }
  return 0;
};

/**
 * Belirli bir ay için (örn. 2026-11) aylık istatistik toplamlarını hesaplar
 */
export const getMonthlyStats = (
  year: number,
  month: number, // 0-indexed (0: Jan, 11: Dec)
  userId?: string
) => {
  const history = getActivityHistory(userId);
  const prefix = `${year}-${String(month + 1).padStart(2, '0')}`;

  let totalMinutes = 0;
  let totalWords = 0;
  let totalGroups = 0;
  let activeDays = 0;

  Object.entries(history).forEach(([dateKey, day]) => {
    if (dateKey.startsWith(prefix) && (day.studyMinutes > 0 || day.wordsPracticed > 0)) {
      totalMinutes += day.studyMinutes;
      totalWords += day.wordsPracticed;
      totalGroups += day.groupsCompleted;
      activeDays += 1;
    }
  });

  return {
    totalMinutes,
    totalWords,
    totalGroups,
    activeDays,
  };
};
