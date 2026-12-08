import React from 'react';
import { BookOpen, Check, ChevronRight, Clock, Trophy, Flame, Headphones, PenLine, RotateCcw, Swords } from 'lucide-react';
import { ViewState } from '../types';
import { formatDateKey, getActivityHistory, parseDateKey } from '../services/activityService';

interface DashboardProps {
  userId?: string;
  userName: string;
  streakDays: number;
  lastActiveDate?: string;
  studyMinutes: number;
  dailyGoal: number;
  totalMastery: number;
  totalWords: number;
  totalMistakes: number;
  onOpenCalendar: () => void;
  onEditGoal: () => void;
  onOpenMistakes: () => void;
  onOpenDecks: () => void;
  onOpenMode: (view: ViewState) => void;
}

const DAY_NAMES = ['Pzt', 'Sal', 'Çar', 'Per', 'Cum', 'Cmt', 'Paz'];

/** Bu haftanın günleri: cihazdaki kayıtlar ve sunucudaki seri birlikte değerlendirilir. */
const getWeek = (streakDays: number, lastActiveDate?: string, userId?: string) => {
  const history = getActivityHistory(userId);
  const now = new Date();
  const todayKey = formatDateKey(now);
  const monday = new Date(now.getFullYear(), now.getMonth(), now.getDate() - ((now.getDay() + 6) % 7));
  const last = lastActiveDate ? parseDateKey(lastActiveDate.slice(0, 10)) : null;

  return DAY_NAMES.map((name, i) => {
    const date = new Date(monday.getFullYear(), monday.getMonth(), monday.getDate() + i);
    const key = formatDateKey(date);
    const daysBeforeLast = last ? Math.round((last.getTime() - date.getTime()) / 86400000) : -1;
    const done =
      (history[key]?.sessions.length ?? 0) > 0 || (daysBeforeLast >= 0 && daysBeforeLast < streakDays);
    return { name, done, isToday: key === todayKey };
  });
};

const Dashboard: React.FC<DashboardProps> = ({
  userId,
  userName,
  streakDays,
  lastActiveDate,
  studyMinutes,
  dailyGoal,
  totalMastery,
  totalWords,
  totalMistakes,
  onOpenCalendar,
  onEditGoal,
  onOpenMistakes,
  onOpenDecks,
  onOpenMode,
}) => {
  const week = getWeek(streakDays, lastActiveDate, userId);
  const doneToday = week.some((d) => d.isToday && d.done);
  const todayMinutes = getActivityHistory(userId)[formatDateKey()]?.studyMinutes ?? 0;
  const todaySessions = getActivityHistory(userId)[formatDateKey()]?.sessions ?? [];
  const reviewedMistakes = todaySessions.some((s) => s.title?.includes('Hatalı Kelimeler Tekrarı'));
  const tasks = [
    { label: 'Bir quiz bitir', done: todaySessions.some((s) => s.type === 'quiz'), onClick: onOpenDecks },
    {
      label: `${dailyGoal} dakika çalış`,
      detail: `${Math.min(todayMinutes, dailyGoal)}/${dailyGoal}`,
      done: todayMinutes >= dailyGoal,
      onClick: onOpenDecks,
    },
    // Tekrar bekleyen hata yoksa yerine kart pratiği görevi gelir
    totalMistakes > 0 || reviewedMistakes
      ? { label: 'Hatalarını tekrar et', done: reviewedMistakes, onClick: onOpenMistakes }
      : { label: 'Bir kart pratiği yap', done: todaySessions.some((s) => s.type === 'flashcard'), onClick: onOpenDecks },
  ];
  const doneCount = tasks.filter((t) => t.done).length;
  const goalPercent = Math.min(100, Math.round((todayMinutes / dailyGoal) * 100));
  const hour = new Date().getHours();
  const greeting = hour >= 5 && hour < 12 ? 'Günaydın' : hour >= 12 && hour < 18 ? 'İyi günler' : 'İyi akşamlar';
  const displayName = (userName.charAt(0).toLocaleUpperCase('tr-TR') + userName.slice(1)) || 'Wordingo';

  const title = streakDays > 0 ? `${streakDays} gündür aralıksız` : 'Yeni bir seri başlat';
  const subtitle = doneToday
    ? 'Bugünkü çalışman tamam.'
    : streakDays > 0
      ? `Bugün de çalış, serin ${streakDays + 1} gün olsun.`
      : 'Bugün kısa bir quiz yeter.';

  const stats = [
    {
      label: 'toplam dk', value: studyMinutes || 1, onClick: onOpenCalendar,
      Icon: Clock, tint: 'bg-blue-100 text-blue-600 dark:bg-blue-500/15 dark:text-blue-400',
    },
    {
      label: 'kusursuz', value: totalMastery,
      Icon: Trophy, tint: 'bg-amber-100 text-amber-600 dark:bg-amber-500/15 dark:text-amber-400',
    },
    {
      label: 'kelime', value: totalWords, onClick: onOpenDecks,
      Icon: BookOpen, tint: 'bg-teal-100 text-teal-600 dark:bg-teal-500/15 dark:text-teal-400',
    },
  ];

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 pt-4 md:pt-5 pb-mobile-nav space-y-5 animate-fade-in">
      {/* Mobil: üst bar yerine sayfanın parçası olan karşılama alanı */}
      <div className="md:hidden space-y-4">
        <div>
          <h1 className="font-display text-2xl font-extrabold text-slate-900 dark:text-white break-words">
            {greeting}, {displayName} 👋
          </h1>
          <p className="text-sm text-slate-500 dark:text-slate-400">{subtitle}</p>
        </div>

        <div className="flex items-stretch gap-2.5">
          <button
            type="button"
            onClick={onOpenCalendar}
            className="flex items-center gap-2 rounded-2xl px-4 py-3 bg-slate-200/70 dark:bg-slate-800 active:scale-95"
          >
            <Flame size={28} className="fill-amber-400 text-amber-500" />
            <span className="text-left">
              <span className="block font-display text-2xl font-extrabold leading-none text-slate-900 dark:text-white">
                {streakDays}
              </span>
              <span className="block text-xs text-slate-500 dark:text-slate-400 whitespace-nowrap">gün seri</span>
            </span>
          </button>

          <button
            type="button"
            onClick={onEditGoal}
            aria-label={`Günlük hedef: ${todayMinutes} / ${dailyGoal} dakika. Değiştirmek için dokun`}
            className="flex-1 min-w-0 flex items-center gap-3 rounded-2xl px-4 py-3 bg-slate-200/70 dark:bg-slate-800 text-left active:scale-[0.99]"
          >
            <span className="flex-1 min-w-0">
              <span className="block text-xs text-slate-500 dark:text-slate-400">Günlük hedef</span>
              <span className="block text-sm text-slate-500 dark:text-slate-400">
                <span className="font-display text-xl font-extrabold text-slate-900 dark:text-white">{todayMinutes}</span>
                {' '}/ {dailyGoal} dk
              </span>
              <span className="block mt-1 h-1.5 rounded-full bg-slate-300 dark:bg-slate-700 overflow-hidden">
                <span className="block h-full rounded-full bg-blue-500" style={{ width: `${goalPercent}%` }} />
              </span>
            </span>
            <svg viewBox="0 0 36 36" className="w-10 h-10 shrink-0 -rotate-90" aria-hidden="true">
              <circle cx="18" cy="18" r="15" fill="none" strokeWidth="4" className="stroke-slate-300 dark:stroke-slate-700" />
              {goalPercent > 0 && (
                <circle cx="18" cy="18" r="15" fill="none" strokeWidth="4" strokeLinecap="round" className="stroke-blue-500"
                  pathLength={100} strokeDasharray={`${goalPercent} 100`} />
              )}
            </svg>
          </button>
        </div>
      </div>

      <section className="bg-white dark:bg-slate-900 rounded-2xl p-4 sm:p-5 shadow-sm dark:shadow-none md:flex md:items-center md:justify-between md:gap-6">
        <div className="hidden md:block">
          <h1 className="font-display text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white">{title}</h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-0.5">{subtitle}</p>
        </div>

        <button
          type="button"
          onClick={onOpenCalendar}
          aria-label="Çalışma takvimini aç"
          className="w-full md:max-w-md flex justify-between"
        >
          {week.map(({ name, done, isToday }) => (
            <span key={name} className="flex flex-col items-center gap-1">
              <span
                className={`w-9 h-9 rounded-full flex items-center justify-center ${
                  done
                    ? 'bg-blue-600 text-white'
                    : isToday
                      ? 'border-2 border-dashed border-blue-500'
                      : 'bg-slate-200/70 dark:bg-slate-800'
                }`}
              >
                {done && <Check size={16} strokeWidth={3} />}
              </span>
              <span
                className={`text-xs ${isToday ? 'font-bold text-slate-900 dark:text-white' : 'text-slate-500 dark:text-slate-400'}`}
              >
                {name}
              </span>
            </span>
          ))}
        </button>
      </section>

      <div className="grid grid-cols-3 gap-2.5">
        {stats.map(({ label, value, onClick, Icon, tint }) => (
          <button
            key={label}
            type="button"
            onClick={onClick}
            disabled={!onClick}
            className="flex flex-col items-center gap-2 min-w-0 rounded-2xl p-3 bg-white dark:bg-slate-900 shadow-sm dark:shadow-none text-center disabled:cursor-default enabled:active:scale-95"
          >
            <span className={`w-9 h-9 rounded-xl flex items-center justify-center ${tint}`}>
              <Icon size={18} />
            </span>
            <span>
              <span className="block font-display text-2xl font-extrabold leading-tight text-slate-900 dark:text-white">{value}</span>
              <span className="block text-xs text-slate-500 dark:text-slate-400">{label}</span>
            </span>
          </button>
        ))}
      </div>

      <div className="hidden md:block bg-white dark:bg-slate-900 rounded-2xl px-4 pt-1.5 pb-4 shadow-sm dark:shadow-none">
        <div className="flex items-center justify-between gap-3 mb-1 text-sm">
          <span className="text-slate-700 dark:text-slate-200">
            Günlük hedef: {todayMinutes} / {dailyGoal} dk
            <span className="text-slate-400"> (%{goalPercent})</span>
          </span>
          <button
            type="button"
            onClick={onEditGoal}
            className="text-xs font-semibold text-blue-600 dark:text-blue-400 hover:underline"
          >
            Değiştir
          </button>
        </div>
        <div className="h-1.5 bg-slate-200 dark:bg-slate-800 rounded-full overflow-hidden">
          <div className="h-full bg-blue-500 rounded-full transition-all duration-500" style={{ width: `${goalPercent}%` }} />
        </div>
      </div>

      {totalMistakes > 0 && (
        <div className="w-full flex items-center gap-3 rounded-2xl p-3 bg-white dark:bg-slate-900 shadow-sm dark:shadow-none">
          <span className="w-12 h-12 shrink-0 rounded-xl bg-rose-100 text-rose-600 dark:bg-rose-500/15 dark:text-rose-400 flex items-center justify-center">
            <RotateCcw size={22} />
          </span>
          <span className="flex-1 min-w-0">
            <span className="block font-display text-base font-extrabold leading-tight text-slate-900 dark:text-white">
              {totalMistakes} kelime tekrar bekliyor
            </span>
            <span className="block text-xs text-slate-500 dark:text-slate-400">Yanlış yaptıklarını pekiştir</span>
          </span>
          <button
            type="button"
            onClick={onOpenMistakes}
            aria-label="Hatalı kelimeleri tekrar et"
            className="w-11 h-11 shrink-0 rounded-full bg-rose-600 text-white flex items-center justify-center active:scale-95"
          >
            <ChevronRight size={20} />
          </button>
        </div>
      )}

      <section className="rounded-2xl p-4 bg-white dark:bg-slate-900 shadow-sm dark:shadow-none">
        <div className="flex items-baseline justify-between gap-3">
          <h2 className="font-display text-lg font-extrabold text-slate-900 dark:text-white">Günlük görevler</h2>
          <span className="text-xs text-slate-500 dark:text-slate-400">{doneCount}/{tasks.length} tamamlandı</span>
        </div>
        <ul className="mt-1 divide-y divide-slate-100 dark:divide-slate-800">
          {tasks.map(({ label, detail, done, onClick }: { label: string; detail?: string; done: boolean; onClick: () => void }) => (
            <li key={label}>
              <button
                type="button"
                onClick={onClick}
                disabled={done}
                className="w-full min-h-[48px] flex items-center gap-3 text-left disabled:cursor-default"
              >
                <span
                  className={`w-6 h-6 shrink-0 rounded-full flex items-center justify-center ${
                    done ? 'bg-blue-600 text-white' : 'border-2 border-slate-300 dark:border-slate-700'
                  }`}
                >
                  {done && <Check size={14} strokeWidth={3} />}
                </span>
                <span className={`flex-1 text-sm font-medium ${done ? 'line-through text-slate-400' : 'text-slate-800 dark:text-slate-100'}`}>
                  {label}
                </span>
                {!done && detail && <span className="text-xs text-slate-500 dark:text-slate-400">{detail}</span>}
                {!done && <ChevronRight size={16} className="text-slate-400" />}
                <span className="sr-only">{done ? 'tamamlandı' : 'bekliyor'}</span>
              </button>
            </li>
          ))}
        </ul>
      </section>

      {/* Çalışma modları: mobilde alt bardaki "+" menüsünde */}
      <div className="hidden md:grid grid-cols-3 gap-2.5">
        {[
          { target: ViewState.DUEL, label: 'Canlı Düello', Icon: Swords },
          { target: ViewState.GRAMMAR, label: 'Gramer Pratiği', Icon: PenLine },
          { target: ViewState.READING, label: 'Okuma & Dinleme', Icon: Headphones },
        ].map(({ target, label, Icon }) => (
          <button
            key={target}
            type="button"
            onClick={() => onOpenMode(target)}
            className="flex items-center gap-2.5 p-3 rounded-2xl bg-white dark:bg-slate-900 shadow-sm dark:shadow-none text-left hover:bg-slate-50 dark:hover:bg-slate-800"
          >
            <Icon size={18} className="text-blue-600 dark:text-blue-400" />
            <span className="font-display text-base font-extrabold text-slate-900 dark:text-white">{label}</span>
          </button>
        ))}
      </div>
    </div>
  );
};

export default Dashboard;
