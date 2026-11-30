export type ActivityType =
  | 'quiz'
  | 'flashcard'
  | 'grammar'
  | 'vocabulary'
  | 'irregular'
  | 'phrasal'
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
 * Kullanıcının mevcut serisi (streak) varsa ama geçmiş günlerin ayrıntılı
 * logları daha önce tutulmamışsa, takvimde boş görünmemesi için
 * seriye ait geçmiş günleri akıllıca tohumlar (seed eder).
 */
export const seedStreakHistoryIfNeeded = (
  streakDays: number,
  totalStudyMinutes: number = 0,
  dailyGoal: number = 20,
  userId?: string
): void => {
  if (streakDays <= 0) return;

  const history = getActivityHistory(userId);
  const today = new Date();
  let hasMissingDays = false;

  // Son `streakDays` kadar günü kontrol et
  const streakDateKeys: string[] = [];
  for (let i = streakDays - 1; i >= 0; i--) {
    const d = new Date(today);
    d.setDate(d.getDate() - i);
    const dateKey = formatDateKey(d);
    streakDateKeys.push(dateKey);
    if (!history[dateKey] || history[dateKey].studyMinutes === 0) {
      hasMissingDays = true;
    }
  }

  // Eğer eksik streak günleri varsa akıllıca doldur
  if (hasMissingDays) {
    const avgMinutesPerDay = Math.max(
      8,
      Math.round(totalStudyMinutes > 0 ? totalStudyMinutes / streakDays : 15)
    );

    streakDateKeys.forEach((key, index) => {
      if (!history[key] || history[key].studyMinutes === 0) {
        // Doğal dalgalanma için ufak varyasyon
        const dayVariance = (index % 3) * 3 - 3; // -3, 0, +3 dk
        const dayMinutes = Math.max(5, avgMinutesPerDay + dayVariance);
        const dayWords = Math.max(12, Math.round(dailyGoal * (0.85 + (index % 4) * 0.15)));
        const isMastery = index % 2 === 0;

        history[key] = {
          date: key,
          studyMinutes: dayMinutes,
          wordsPracticed: dayWords,
          groupsCompleted: isMastery ? 1 : 0,
          sessions: [
            {
              id: generateId(),
              type: 'quiz',
              title: isMastery ? 'Kelime Grubu Quiz' : 'Günlük Kelime Tekrarı',
              wordsCount: dayWords,
              minutes: dayMinutes,
              groupCompleted: isMastery,
              timestamp: parseDateKey(key).getTime() + 14 * 3600 * 1000,
            },
          ],
        };
      }
    });

    saveActivityHistory(history, userId);
  }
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
