import React, { useMemo, useState } from 'react';
import { ArrowLeft, ChevronLeft, ChevronRight, Flame, Play } from 'lucide-react';
import { getActivityHistory, getMonthlyStats, formatDateKey, parseDateKey } from '../services/activityService';
import { ACTIVITY_TYPE_CONFIG, MONTH_NAMES, WEEKDAY_NAMES } from './ActivityCalendar';

interface MobileCalendarProps {
  userId?: string;
  streakDays: number;
  onBack: () => void;
  onStartQuiz: () => void;
}

// Çalışma süresine göre gün dairesinin rengi
const getDayStyle = (minutes: number) => {
  if (minutes >= 25) return 'bg-amber-500 text-white font-bold';
  if (minutes >= 10) return 'bg-amber-300 dark:bg-amber-600/70 text-amber-950 dark:text-white font-bold';
  if (minutes > 0) return 'bg-amber-100 dark:bg-amber-900/40 text-amber-800 dark:text-amber-200 font-semibold';
  return 'text-slate-600 dark:text-slate-300';
};

const MobileCalendar: React.FC<MobileCalendarProps> = ({ userId, streakDays, onBack, onStartQuiz }) => {
  const todayKey = formatDateKey();
  const [month, setMonth] = useState(() => {
    const now = new Date();
    return new Date(now.getFullYear(), now.getMonth(), 1);
  });
  const [selectedKey, setSelectedKey] = useState(todayKey);
  const history = useMemo(() => getActivityHistory(userId), [userId]);

  const year = month.getFullYear();
  const monthIndex = month.getMonth();
  const stats = getMonthlyStats(year, monthIndex, userId);
  const leadingBlanks = (month.getDay() + 6) % 7; // Pazartesi başlangıçlı
  const dayCount = new Date(year, monthIndex + 1, 0).getDate();

  const selected = history[selectedKey];
  const selectedDate = parseDateKey(selectedKey);
  const studiedToday = (history[todayKey]?.sessions.length ?? 0) > 0;

  const changeMonth = (step: number) => setMonth(new Date(year, monthIndex + step, 1));

  return (
    <div className="max-w-md mx-auto px-4 pb-mobile-nav animate-fade-in">
      <div className="safe-area-inset-top">
        <div className="h-14 flex items-center gap-2">
          <button
            type="button"
            onClick={onBack}
            className="w-11 h-11 -ml-2 flex items-center justify-center rounded-xl text-slate-600 dark:text-slate-300 active:scale-95"
            aria-label="Geri"
          >
            <ArrowLeft size={20} />
          </button>
          <h1 className="text-base font-bold text-slate-900 dark:text-white">Çalışma Takvimi</h1>
        </div>
      </div>

      <div className="space-y-4">
        {/* Seri özeti */}
        <div className="flex items-center gap-4 rounded-3xl p-5 bg-amber-50 dark:bg-amber-950/30 border border-amber-200/70 dark:border-amber-900/40">
          <Flame
            size={48}
            className="shrink-0 fill-amber-400 text-amber-500"
          />
          <div>
            <p className="text-3xl font-extrabold leading-none text-slate-900 dark:text-white">
              {streakDays} <span className="text-base font-bold">gün seri</span>
            </p>
            <p className="text-xs text-slate-600 dark:text-slate-400 mt-1.5">
              {studiedToday ? 'Bugün çalıştın, harika!' : 'Serini korumak için bugün çalış.'}
            </p>
          </div>
        </div>

        {/* Ay görünümü */}
        <div className="rounded-3xl p-3 bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800">
          <div className="flex items-center justify-between mb-2">
            <button
              type="button"
              onClick={() => changeMonth(-1)}
              className="w-11 h-11 flex items-center justify-center rounded-xl text-slate-600 dark:text-slate-300 active:scale-95"
              aria-label="Önceki Ay"
            >
              <ChevronLeft size={20} />
            </button>
            <span className="text-sm font-bold text-slate-900 dark:text-white">
              {MONTH_NAMES[monthIndex]} {year}
            </span>
            <button
              type="button"
              onClick={() => changeMonth(1)}
              className="w-11 h-11 flex items-center justify-center rounded-xl text-slate-600 dark:text-slate-300 active:scale-95"
              aria-label="Sonraki Ay"
            >
              <ChevronRight size={20} />
            </button>
          </div>

          <div className="grid grid-cols-7 gap-y-1 text-center">
            {WEEKDAY_NAMES.map((name) => (
              <div key={name} className="py-1 text-[11px] font-bold text-slate-400">
                {name}
              </div>
            ))}
            {Array.from({ length: leadingBlanks }, (_, i) => (
              <div key={`blank-${i}`} />
            ))}
            {Array.from({ length: dayCount }, (_, i) => {
              const key = formatDateKey(new Date(year, monthIndex, i + 1));
              const minutes = history[key]?.studyMinutes ?? 0;
              return (
                <button
                  key={key}
                  type="button"
                  onClick={() => setSelectedKey(key)}
                  aria-pressed={key === selectedKey}
                  aria-label={`${i + 1} ${MONTH_NAMES[monthIndex]}${minutes > 0 ? `, ${minutes} dakika` : ''}`}
                  className="h-11 flex items-center justify-center"
                >
                  <span
                    className={`w-9 h-9 rounded-full flex items-center justify-center text-xs ${getDayStyle(minutes)} ${
                      key === selectedKey
                        ? 'ring-2 ring-blue-500'
                        : key === todayKey
                          ? 'border-2 border-dashed border-blue-500'
                          : ''
                    }`}
                  >
                    {i + 1}
                  </span>
                </button>
              );
            })}
          </div>

          <div className="grid grid-cols-3 mt-2 pt-3 border-t border-slate-100 dark:border-slate-800 text-center">
            {[
              { label: 'Bu ay süre', value: `${stats.totalMinutes} dk` },
              { label: 'Kelime', value: stats.totalWords },
              { label: 'Aktif gün', value: stats.activeDays },
            ].map((item) => (
              <div key={item.label}>
                <p className="text-sm font-bold text-slate-900 dark:text-white">{item.value}</p>
                <p className="text-[11px] text-slate-400">{item.label}</p>
              </div>
            ))}
          </div>
        </div>

        {/* Seçili gün */}
        <div>
          <div className="flex items-baseline justify-between mb-2 px-1">
            <h2 className="text-sm font-bold text-slate-900 dark:text-white">
              {selectedDate.getDate()} {MONTH_NAMES[selectedDate.getMonth()]}
              {selectedKey === todayKey && ' · Bugün'}
            </h2>
            <span className="text-xs text-slate-400">
              {selected?.studyMinutes ?? 0} dk · {selected?.wordsPracticed ?? 0} kelime
            </span>
          </div>

          {!selected?.sessions.length ? (
            <div className="p-4 text-center rounded-2xl border border-dashed border-slate-200 dark:border-slate-800">
              <p className="text-xs text-slate-500 dark:text-slate-400">Bu tarihte çalışma kaydı yok.</p>
              {selectedKey === todayKey && (
                <button
                  type="button"
                  onClick={onStartQuiz}
                  className="mt-3 min-h-[44px] inline-flex items-center gap-1.5 px-4 rounded-xl bg-blue-600 text-white text-xs font-bold active:scale-95"
                >
                  <Play size={12} className="fill-current" />
                  <span>Hemen Pratik Yap</span>
                </button>
              )}
            </div>
          ) : (
            <ul className="space-y-2">
              {selected.sessions.map((session) => {
                const cfg = ACTIVITY_TYPE_CONFIG[session.type] || ACTIVITY_TYPE_CONFIG.quiz;
                return (
                  <li
                    key={session.id}
                    className="flex items-center gap-3 p-3 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800"
                  >
                    <span className="text-base shrink-0" role="img" aria-label={cfg.label}>
                      {cfg.icon}
                    </span>
                    <div className="min-w-0">
                      <p className="text-xs font-bold text-slate-900 dark:text-white truncate">{session.title}</p>
                      <p className="text-[11px] text-slate-400">
                        {new Date(session.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })} ·{' '}
                        {session.minutes} dk
                        {session.wordsCount > 0 && ` · ${session.wordsCount} kelime`}
                      </p>
                    </div>
                  </li>
                );
              })}
            </ul>
          )}
        </div>
      </div>
    </div>
  );
};

export default MobileCalendar;
