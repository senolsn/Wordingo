import React, { useState, useEffect, useMemo } from 'react';
import {
  ChevronLeft,
  ChevronRight,
  Clock,
  Flame,
  Trophy,
  BookOpen,
  Calendar as CalendarIcon,
  Sparkles,
  CheckCircle2,
  X,
  Play,
  RotateCcw,
} from 'lucide-react';
import {
  getActivityHistory,
  formatDateKey,
  DayActivity,
  getMonthlyStats,
  ActivityType,
} from '../services/activityService';

interface ActivityCalendarProps {
  userId?: string;
  streakDays?: number;
  totalMastery?: number;
  onClose?: () => void;
  onStartQuiz?: () => void;
}

export const MONTH_NAMES = [
  'Ocak',
  'Şubat',
  'Mart',
  'Nisan',
  'Mayıs',
  'Haziran',
  'Temmuz',
  'Ağustos',
  'Eylül',
  'Ekim',
  'Kasım',
  'Aralık',
];

export const WEEKDAY_NAMES = ['Pzt', 'Sal', 'Çar', 'Per', 'Cum', 'Cmt', 'Paz'];

export const ACTIVITY_TYPE_CONFIG: Record<
  ActivityType,
  { label: string; icon: string; badgeClass: string }
> = {
  quiz: {
    label: 'Quiz',
    icon: '📝',
    badgeClass: 'bg-blue-50 dark:bg-blue-950/40 text-blue-700 dark:text-blue-300 border-blue-200 dark:border-blue-800',
  },
  flashcard: {
    label: 'Kelime Kartları',
    icon: '🃏',
    badgeClass: 'bg-indigo-50 dark:bg-indigo-950/40 text-indigo-700 dark:text-indigo-300 border-indigo-200 dark:border-indigo-800',
  },
  grammar: {
    label: 'Gramer Pratiği',
    icon: '📘',
    badgeClass: 'bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-300 border-emerald-200 dark:border-emerald-800',
  },
  reading: {
    label: 'Okuma & Dinleme',
    icon: '📖',
    badgeClass: 'bg-teal-50 dark:bg-teal-950/40 text-teal-700 dark:text-teal-300 border-teal-200 dark:border-teal-800',
  },
  vocabulary: {
    label: 'Özel Set',
    icon: '🌟',
    badgeClass: 'bg-purple-50 dark:bg-purple-950/40 text-purple-700 dark:text-purple-300 border-purple-200 dark:border-purple-800',
  },
  irregular: {
    label: 'Düzensiz Fiiller',
    icon: '⚡',
    badgeClass: 'bg-amber-50 dark:bg-amber-950/40 text-amber-700 dark:text-amber-300 border-amber-200 dark:border-amber-800',
  },
  phrasal: {
    label: 'Deyimsel Fiiller',
    icon: '🎯',
    badgeClass: 'bg-cyan-50 dark:bg-cyan-950/40 text-cyan-700 dark:text-cyan-300 border-cyan-200 dark:border-cyan-800',
  },
  duel: {
    label: 'Canlı Düello',
    icon: '⚔️',
    badgeClass: 'bg-rose-50 dark:bg-rose-950/40 text-rose-700 dark:text-rose-300 border-rose-200 dark:border-rose-800',
  },
};

const formatMinutesToHours = (totalMinutes: number): string => {
  if (totalMinutes < 60) return `${totalMinutes} dk`;
  const hours = Math.floor(totalMinutes / 60);
  const mins = totalMinutes % 60;
  return mins > 0 ? `${hours} sa ${mins} dk` : `${hours} sa`;
};

const ActivityCalendar: React.FC<ActivityCalendarProps> = ({
  userId,
  streakDays = 0,
  totalMastery = 0,
  onClose,
  onStartQuiz,
}) => {
  const today = useMemo(() => new Date(), []);
  const todayKey = useMemo(() => formatDateKey(today), [today]);

  const [currentYear, setCurrentYear] = useState<number>(today.getFullYear());
  const [currentMonth, setCurrentMonth] = useState<number>(today.getMonth());
  const [selectedDateKey, setSelectedDateKey] = useState<string>(todayKey);
  const [history, setHistory] = useState(() => getActivityHistory(userId));

  // Aktivite güncellendiğinde takvimi reaktif güncelle
  useEffect(() => {
    const handleUpdate = () => {
      setHistory(getActivityHistory(userId));
    };

    window.addEventListener('wordingo-activity-updated', handleUpdate);
    return () => window.removeEventListener('wordingo-activity-updated', handleUpdate);
  }, [userId]);

  // Ay değiştirme işlemleri
  const handlePrevMonth = () => {
    if (currentMonth === 0) {
      setCurrentMonth(11);
      setCurrentYear((y) => y - 1);
    } else {
      setCurrentMonth((m) => m - 1);
    }
  };

  const handleNextMonth = () => {
    if (currentMonth === 11) {
      setCurrentMonth(0);
      setCurrentYear((y) => y + 1);
    } else {
      setCurrentMonth((m) => m + 1);
    }
  };

  const handleGoToday = () => {
    setCurrentYear(today.getFullYear());
    setCurrentMonth(today.getMonth());
    setSelectedDateKey(todayKey);
  };

  // Ayın günleri matrisi (Pazartesi başlangıçlı 7xN grid)
  const calendarDays = useMemo(() => {
    const firstDayOfMonth = new Date(currentYear, currentMonth, 1);
    const lastDayOfMonth = new Date(currentYear, currentMonth + 1, 0);

    // JS getDay(): 0: Pazar, 1: Pazartesi ... 6: Cumartesi
    // Pazartesi'yi 0 yapmak için: (day + 6) % 7
    const startWeekday = (firstDayOfMonth.getDay() + 6) % 7;
    const totalDays = lastDayOfMonth.getDate();

    const days: {
      dateKey: string;
      dayNumber: number;
      isCurrentMonth: boolean;
      isToday: boolean;
      activity?: DayActivity;
    }[] = [];

    // Önceki ayın günleri (boşluk doldurma)
    const prevMonthLastDay = new Date(currentYear, currentMonth, 0).getDate();
    for (let i = startWeekday - 1; i >= 0; i--) {
      const d = prevMonthLastDay - i;
      const prevDate = new Date(currentYear, currentMonth - 1, d);
      const key = formatDateKey(prevDate);
      days.push({
        dateKey: key,
        dayNumber: d,
        isCurrentMonth: false,
        isToday: key === todayKey,
        activity: history[key],
      });
    }

    // Bu ayın günleri
    for (let d = 1; d <= totalDays; d++) {
      const thisDate = new Date(currentYear, currentMonth, d);
      const key = formatDateKey(thisDate);
      days.push({
        dateKey: key,
        dayNumber: d,
        isCurrentMonth: true,
        isToday: key === todayKey,
        activity: history[key],
      });
    }

    // Sonraki ayın günleri (haftayı 7'ye tamamlama)
    const remaining = (7 - (days.length % 7)) % 7;
    for (let d = 1; d <= remaining; d++) {
      const nextDate = new Date(currentYear, currentMonth + 1, d);
      const key = formatDateKey(nextDate);
      days.push({
        dateKey: key,
        dayNumber: d,
        isCurrentMonth: false,
        isToday: key === todayKey,
        activity: history[key],
      });
    }

    return days;
  }, [currentYear, currentMonth, todayKey, history]);

  // Aylık istatistikler
  const monthlyStats = useMemo(() => {
    return getMonthlyStats(currentYear, currentMonth, userId);
  }, [currentYear, currentMonth, userId, history]);

  // Seçili günün aktivitesi
  const selectedDayActivity = useMemo(() => {
    return (
      history[selectedDateKey] || {
        date: selectedDateKey,
        studyMinutes: 0,
        wordsPracticed: 0,
        groupsCompleted: 0,
        sessions: [],
      }
    );
  }, [selectedDateKey, history]);

  // Seçili günün okunabilir tarihi
  const formattedSelectedDate = useMemo(() => {
    const [y, m, d] = selectedDateKey.split('-').map(Number);
    const dateObj = new Date(y, m - 1, d);
    const dayName = [
      'Pazar',
      'Pazartesi',
      'Salı',
      'Çarşamba',
      'Perşembe',
      'Cuma',
      'Cumartesi',
    ][dateObj.getDay()];
    return `${d} ${MONTH_NAMES[m - 1]} ${y}, ${dayName}`;
  }, [selectedDateKey]);

  return (
    <div className="bg-white dark:bg-slate-900 border border-slate-200/90 dark:border-slate-800 rounded-3xl p-4 sm:p-6 shadow-xs transition-all space-y-6">
      {/* 1. Üst Bar: Başlık, Ay Gezintisi ve Butonlar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-100 dark:border-slate-800/80 pb-4">
        <div className="flex items-center gap-2.5">
          <div className="w-10 h-10 rounded-2xl bg-blue-50 dark:bg-blue-950/50 text-blue-600 dark:text-blue-400 flex items-center justify-center shrink-0 border border-blue-100 dark:border-blue-900/40">
            <CalendarIcon size={20} />
          </div>
          <div>
            <h2 className="text-base sm:text-lg font-bold text-slate-900 dark:text-white flex items-center gap-2">
              <span>Çalışma & Aktivite Takvimi</span>
              {streakDays > 0 && (
                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-bold bg-amber-50 dark:bg-amber-950/40 text-amber-600 dark:text-amber-400 border border-amber-200 dark:border-amber-900/40">
                  <Flame size={12} className="fill-amber-400 text-amber-500" />
                  <span>{streakDays} Gün Seri</span>
                </span>
              )}
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Günlük çalışma süreleriniz, kelime tekrarlarınız ve gelişiminiz
            </p>
          </div>
        </div>

        {/* Ay Gezintisi Kontrolleri */}
        <div className="flex items-center gap-1.5 self-end sm:self-auto">
          <button
            type="button"
            onClick={handleGoToday}
            className="px-2.5 py-1.5 rounded-xl text-xs font-semibold bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700 transition-colors"
          >
            Bugün
          </button>
          <div className="flex items-center gap-1 bg-slate-100 dark:bg-slate-800 p-1 rounded-xl">
            <button
              type="button"
              onClick={handlePrevMonth}
              className="w-8 h-8 flex items-center justify-center rounded-lg text-slate-600 dark:text-slate-300 hover:bg-white dark:hover:bg-slate-700 transition-colors"
              aria-label="Önceki Ay"
            >
              <ChevronLeft size={16} />
            </button>
            <span className="px-2 text-xs font-bold text-slate-800 dark:text-slate-200 min-w-[105px] text-center select-none">
              {MONTH_NAMES[currentMonth]} {currentYear}
            </span>
            <button
              type="button"
              onClick={handleNextMonth}
              className="w-8 h-8 flex items-center justify-center rounded-lg text-slate-600 dark:text-slate-300 hover:bg-white dark:hover:bg-slate-700 transition-colors"
              aria-label="Sonraki Ay"
            >
              <ChevronRight size={16} />
            </button>
          </div>
          {onClose && (
            <button
              type="button"
              onClick={onClose}
              className="w-8 h-8 flex items-center justify-center rounded-xl text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors ml-1"
              title="Kapat"
            >
              <X size={18} />
            </button>
          )}
        </div>
      </div>

      {/* 2. Aylık İstatistik Özeti (4 Kart) */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 sm:gap-3">
        <div className="bg-slate-50 dark:bg-slate-950/40 border border-slate-200/70 dark:border-slate-800/80 p-3 rounded-2xl">
          <div className="flex items-center justify-between text-slate-500 dark:text-slate-400 mb-1">
            <span className="text-[11px] font-medium">Bu Ayki Süre</span>
            <Clock size={14} className="text-blue-500" />
          </div>
          <div className="text-lg sm:text-xl font-bold text-slate-900 dark:text-white">
            {formatMinutesToHours(monthlyStats.totalMinutes)}
          </div>
        </div>

        <div className="bg-slate-50 dark:bg-slate-950/40 border border-slate-200/70 dark:border-slate-800/80 p-3 rounded-2xl">
          <div className="flex items-center justify-between text-slate-500 dark:text-slate-400 mb-1">
            <span className="text-[11px] font-medium">Tekrar Edilen</span>
            <BookOpen size={14} className="text-emerald-500" />
          </div>
          <div className="text-lg sm:text-xl font-bold text-slate-900 dark:text-white">
            {monthlyStats.totalWords}{' '}
            <span className="text-xs font-normal text-slate-400">kelime</span>
          </div>
        </div>

        <div className="bg-slate-50 dark:bg-slate-950/40 border border-slate-200/70 dark:border-slate-800/80 p-3 rounded-2xl">
          <div className="flex items-center justify-between text-slate-500 dark:text-slate-400 mb-1">
            <span className="text-[11px] font-medium">Biten Grup / Quiz</span>
            <Trophy size={14} className="text-amber-500" />
          </div>
          <div className="text-lg sm:text-xl font-bold text-slate-900 dark:text-white">
            {monthlyStats.totalGroups}{' '}
            <span className="text-xs font-normal text-slate-400">adet</span>
          </div>
        </div>

        <div className="bg-slate-50 dark:bg-slate-950/40 border border-slate-200/70 dark:border-slate-800/80 p-3 rounded-2xl">
          <div className="flex items-center justify-between text-slate-500 dark:text-slate-400 mb-1">
            <span className="text-[11px] font-medium">Aktif Gün</span>
            <Sparkles size={14} className="text-purple-500" />
          </div>
          <div className="text-lg sm:text-xl font-bold text-slate-900 dark:text-white">
            {monthlyStats.activeDays}{' '}
            <span className="text-xs font-normal text-slate-400">gün</span>
          </div>
        </div>
      </div>

      {/* 3. Ana Gövde: Solda Aylık Takvim Izgarası, Sağda Seçili Gün Detayı */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        {/* Takvim Izgarası (7 veya 8 kolon) */}
        <div className="lg:col-span-7 xl:col-span-8 space-y-2">
          {/* Haftanın Günleri Başlığı */}
          <div className="grid grid-cols-7 gap-1 sm:gap-1.5 text-center">
            {WEEKDAY_NAMES.map((w, idx) => (
              <div
                key={w}
                className={`py-1 text-[11px] font-bold ${
                  idx >= 5 ? 'text-blue-600 dark:text-blue-400' : 'text-slate-400 dark:text-slate-500'
                }`}
              >
                {w}
              </div>
            ))}
          </div>

          {/* Gün Hücreleri Izgarası */}
          <div className="grid grid-cols-7 gap-1 sm:gap-1.5">
            {calendarDays.map((item) => {
              const isSelected = item.dateKey === selectedDateKey;
              const hasActivity = item.activity && item.activity.studyMinutes > 0;
              const minutes = item.activity?.studyMinutes || 0;
              const words = item.activity?.wordsPracticed || 0;

              // Aktivite seviyesi belirleme (Heatmap renkleri)
              let activityBg = 'bg-slate-50/70 dark:bg-slate-950/30 hover:bg-slate-100 dark:hover:bg-slate-800/60';
              let activityText = item.isCurrentMonth
                ? 'text-slate-700 dark:text-slate-200'
                : 'text-slate-300 dark:text-slate-600';

              if (hasActivity) {
                if (minutes >= 25) {
                  activityBg = 'bg-blue-600 dark:bg-blue-600 text-white hover:bg-blue-700 shadow-xs';
                  activityText = 'text-white font-bold';
                } else if (minutes >= 10) {
                  activityBg =
                    'bg-blue-100 dark:bg-blue-900/50 text-blue-900 dark:text-blue-100 hover:bg-blue-200 dark:hover:bg-blue-800/60 border border-blue-200/80 dark:border-blue-800/60';
                  activityText = 'text-blue-900 dark:text-blue-100 font-bold';
                } else {
                  activityBg =
                    'bg-blue-50 dark:bg-blue-950/40 text-blue-800 dark:text-blue-200 hover:bg-blue-100 dark:hover:bg-blue-900/50 border border-blue-100 dark:border-blue-900/40';
                  activityText = 'text-blue-800 dark:text-blue-200 font-semibold';
                }
              }

              return (
                <button
                  key={item.dateKey}
                  type="button"
                  onClick={() => setSelectedDateKey(item.dateKey)}
                  className={`relative rounded-xl p-1.5 sm:p-2 min-h-[46px] sm:min-h-[58px] flex flex-col justify-between items-center transition-all active:scale-95 text-center focus:outline-none ${activityBg} ${
                    isSelected
                      ? 'ring-2 ring-blue-500 ring-offset-2 dark:ring-offset-slate-900 z-10 scale-[1.02]'
                      : ''
                  } ${
                    item.isToday && !hasActivity
                      ? 'border-2 border-dashed border-blue-500/80 dark:border-blue-400/80'
                      : ''
                  }`}
                  title={`${item.dateKey}${hasActivity ? ` - ${minutes} dk · ${words} kelime` : ''}`}
                >
                  {/* Gün Sayısı */}
                  <div className="flex items-center justify-between w-full">
                    <span className={`text-xs ${activityText}`}>
                      {item.dayNumber}
                    </span>
                    {item.isToday && (
                      <span
                        className={`w-1.5 h-1.5 rounded-full ${
                          hasActivity && minutes >= 25 ? 'bg-amber-300' : 'bg-blue-500'
                        }`}
                        title="Bugün"
                      />
                    )}
                  </div>

                  {/* Masaüstü ve Mobilde Aktivite Göstergesi */}
                  {hasActivity ? (
                    <div className="w-full mt-1 flex items-center justify-center gap-1">
                      {minutes >= 25 && (
                        <Flame
                          size={11}
                          className="shrink-0 fill-amber-300 text-amber-200 sm:inline"
                        />
                      )}
                      <span className="text-[10px] leading-tight font-medium truncate hidden sm:inline">
                        {minutes}dk
                      </span>
                      <span className="sm:hidden w-1.5 h-1.5 rounded-full bg-current opacity-80" />
                    </div>
                  ) : (
                    <div className="h-2" />
                  )}
                </button>
              );
            })}
          </div>

          {/* Isı Haritası Lejantı (Renk Anlamları) */}
          <div className="flex items-center justify-between pt-2 px-1 text-[11px] text-slate-400 dark:text-slate-500">
            <span>Aktivite Seviyesi:</span>
            <div className="flex items-center gap-1.5">
              <span className="text-[10px]">Az</span>
              <span className="w-3 h-3 rounded bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700" />
              <span className="w-3 h-3 rounded bg-blue-50 dark:bg-blue-950/40 border border-blue-200/50" />
              <span className="w-3 h-3 rounded bg-blue-200 dark:bg-blue-800/60" />
              <span className="w-3 h-3 rounded bg-blue-600" />
              <span className="text-[10px]">Çok</span>
            </div>
          </div>
        </div>

        {/* 4. Sağ Taraf: Seçili Gün Detay Kartı */}
        <div className="lg:col-span-5 xl:col-span-4 bg-slate-50/70 dark:bg-slate-950/40 border border-slate-200/80 dark:border-slate-800 rounded-2xl p-4 sm:p-5 space-y-4">
          <div className="border-b border-slate-200/70 dark:border-slate-800 pb-3">
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500">
                Günün Detayı
              </span>
              {selectedDateKey === todayKey && (
                <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-blue-50 dark:bg-blue-950/50 text-blue-600 dark:text-blue-400 border border-blue-200 dark:border-blue-800">
                  Bugün
                </span>
              )}
            </div>
            <h3 className="text-sm sm:text-base font-bold text-slate-900 dark:text-white mt-1">
              {formattedSelectedDate}
            </h3>
          </div>

          {/* Günün 3 Ana Metriği */}
          <div className="grid grid-cols-3 gap-2 text-center">
            <div className="bg-white dark:bg-slate-900 p-2.5 rounded-xl border border-slate-200/60 dark:border-slate-800/80">
              <div className="text-sm sm:text-base font-bold text-blue-600 dark:text-blue-400">
                {selectedDayActivity.studyMinutes > 0
                  ? `${selectedDayActivity.studyMinutes} dk`
                  : '0 dk'}
              </div>
              <div className="text-[10px] text-slate-400 mt-0.5">Çalışma</div>
            </div>

            <div className="bg-white dark:bg-slate-900 p-2.5 rounded-xl border border-slate-200/60 dark:border-slate-800/80">
              <div className="text-sm sm:text-base font-bold text-emerald-600 dark:text-emerald-400">
                {selectedDayActivity.wordsPracticed}
              </div>
              <div className="text-[10px] text-slate-400 mt-0.5">Kelime</div>
            </div>

            <div className="bg-white dark:bg-slate-900 p-2.5 rounded-xl border border-slate-200/60 dark:border-slate-800/80">
              <div className="text-sm sm:text-base font-bold text-amber-600 dark:text-amber-400">
                {selectedDayActivity.groupsCompleted}
              </div>
              <div className="text-[10px] text-slate-400 mt-0.5">Tamamlanan</div>
            </div>
          </div>

          {/* Günlük Aktivite Listesi */}
          <div>
            <h4 className="text-xs font-bold text-slate-700 dark:text-slate-300 mb-2.5 flex items-center justify-between">
              <span>Aktivite Geçmişi</span>
              <span className="text-[11px] font-normal text-slate-400">
                {selectedDayActivity.sessions.length} oturum
              </span>
            </h4>

            {selectedDayActivity.sessions.length === 0 ? (
              <div className="p-4 text-center rounded-xl border border-dashed border-slate-200 dark:border-slate-800 bg-white/60 dark:bg-slate-900/40">
                <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
                  Bu tarihte henüz bir çalışma oturumu kaydedilmemiş.
                </p>
                {selectedDateKey === todayKey && onStartQuiz && (
                  <button
                    type="button"
                    onClick={onStartQuiz}
                    className="mt-3 inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold transition-all active:scale-95 shadow-xs"
                  >
                    <Play size={12} className="fill-current" />
                    <span>Hemen Pratik Yap</span>
                  </button>
                )}
              </div>
            ) : (
              <ul className="space-y-2 max-h-[220px] overflow-y-auto pr-1">
                {selectedDayActivity.sessions.map((session) => {
                  const cfg =
                    ACTIVITY_TYPE_CONFIG[session.type] || ACTIVITY_TYPE_CONFIG.quiz;
                  const timeStr = new Date(session.timestamp).toLocaleTimeString([], {
                    hour: '2-digit',
                    minute: '2-digit',
                  });

                  return (
                    <li
                      key={session.id}
                      className="bg-white dark:bg-slate-900 p-2.5 rounded-xl border border-slate-200/70 dark:border-slate-800 flex items-center justify-between gap-2.5 text-xs"
                    >
                      <div className="flex items-center gap-2 min-w-0">
                        <span className="text-sm shrink-0" role="img" aria-label={cfg.label}>
                          {cfg.icon}
                        </span>
                        <div className="min-w-0">
                          <p className="font-bold text-slate-800 dark:text-slate-100 truncate">
                            {session.title}
                          </p>
                          <p className="text-[10px] text-slate-400">
                            {timeStr} · {session.minutes} dk
                            {session.groupCompleted && ' · 🏆 Tamamlandı'}
                          </p>
                        </div>
                      </div>
                      {session.wordsCount > 0 && (
                        <span className="px-2 py-0.5 rounded-md text-[10px] font-bold bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 shrink-0">
                          +{session.wordsCount} kelime
                        </span>
                      )}
                    </li>
                  );
                })}
              </ul>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default ActivityCalendar;
