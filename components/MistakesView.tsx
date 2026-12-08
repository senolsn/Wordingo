import React from 'react';
import { BookOpen, Check, CheckCircle2, Loader2, Play, RotateCcw, Trash2 } from 'lucide-react';
import { Word } from '../types';

interface MistakesViewProps {
  words: Word[];
  isClearing: boolean;
  onStartQuiz: () => void;
  onClearAll: () => void;
  onDeleteWord: (id: string, en: string) => void;
  onLearned: (id: string) => void;
  onOpenDecks: () => void;
}

// Kelime grubu kartlarıyla aynı süs daireleri
const Circles = () => (
  <>
    <span aria-hidden="true" className="absolute -right-8 -bottom-10 w-36 h-36 rounded-full bg-white/10" />
    <span aria-hidden="true" className="absolute right-14 -bottom-14 w-24 h-24 rounded-full bg-white/10" />
  </>
);

const MistakesView: React.FC<MistakesViewProps> = ({
  words,
  isClearing,
  onStartQuiz,
  onClearAll,
  onDeleteWord,
  onLearned,
  onOpenDecks,
}) => (
  <div className="max-w-4xl mx-auto px-4 sm:px-6 pt-5 pb-mobile-nav space-y-3 animate-fade-in">
    {words.length === 0 ? (
      <section className="relative overflow-hidden rounded-3xl p-5 flex flex-col items-start gap-3 text-white bg-teal-600">
        <Circles />
        <CheckCircle2 size={32} />
        <div className="relative">
          <h1 className="font-display text-xl font-extrabold leading-tight">Tekrar bekleyen kelimen yok 🎉</h1>
          <p className="text-[13px] text-white/85 mt-0.5">Quizlerde yanlış yaptığın kelimeler burada toplanır.</p>
        </div>
        <button
          type="button"
          onClick={onOpenDecks}
          className="relative min-h-[38px] px-4 rounded-full bg-white text-slate-900 dark:text-slate-950 text-[13px] font-bold flex items-center gap-2 active:scale-95"
        >
          <BookOpen size={14} />
          Kelime gruplarına göz at
        </button>
      </section>
    ) : (
      <>
        <section className="relative overflow-hidden rounded-3xl p-4 flex flex-col gap-3 text-white bg-rose-600">
          <Circles />
          <span className="relative self-start px-3 py-1 rounded-full bg-white/20 text-xs font-semibold flex items-center gap-1.5">
            <RotateCcw size={12} />
            Hata havuzu
          </span>
          <div className="relative">
            <h1 className="font-display text-xl font-extrabold leading-tight">{words.length} kelime tekrar bekliyor</h1>
            <p className="text-[13px] text-white/85 mt-0.5">Quizlerde yanlış yaptığın kelimeler burada toplanır.</p>
          </div>
          <div className="relative flex flex-wrap gap-2">
            <button
              type="button"
              onClick={onStartQuiz}
              className="min-h-[38px] px-4 rounded-full bg-white text-slate-900 dark:text-slate-950 text-[13px] font-bold flex items-center gap-2 active:scale-95"
            >
              <Play size={13} className="fill-current" />
              Hepsini tekrarla
            </button>
            <button
              type="button"
              onClick={onClearAll}
              disabled={isClearing}
              className="min-h-[38px] px-4 rounded-full bg-white/20 hover:bg-white/30 text-[13px] font-semibold flex items-center gap-2 active:scale-95 disabled:opacity-50"
            >
              {isClearing ? <Loader2 size={13} className="animate-spin" /> : <Trash2 size={13} />}
              Hataları sil
            </button>
          </div>
        </section>

        <ul className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
          {words.map((w) => (
            <li
              key={w.id}
              className="flex items-center gap-2 rounded-3xl p-3.5 bg-white dark:bg-slate-900 shadow-sm dark:shadow-none"
            >
              <div className="flex-1 min-w-0">
                <span className="inline-block px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-rose-100 text-rose-700 dark:bg-rose-500/15 dark:text-rose-300">
                  {w.wrong_count} kez yanlış
                </span>
                <p className="font-display text-lg font-extrabold leading-tight mt-1 break-words text-slate-900 dark:text-white">
                  {w.en}
                </p>
                <p className="text-[13px] text-slate-500 dark:text-slate-400 break-words">{w.tr}</p>
              </div>
              <button
                type="button"
                onClick={() => onDeleteWord(w.id, w.en)}
                className="w-9 h-9 min-h-0 min-w-0 shrink-0 rounded-full bg-slate-200/70 dark:bg-slate-800 text-slate-600 dark:text-slate-300 flex items-center justify-center active:scale-95 focus:outline-none focus-visible:ring-2 focus-visible:ring-rose-500"
                title="Bu kelimeyi hatalar havuzundan sil"
                aria-label={`${w.en} kelimesini hatalar havuzundan sil`}
              >
                <Trash2 size={15} />
              </button>
              <button
                type="button"
                onClick={() => onLearned(w.id)}
                className="w-9 h-9 min-h-0 min-w-0 shrink-0 rounded-full bg-teal-600 text-white flex items-center justify-center active:scale-95 focus:outline-none focus-visible:ring-2 focus-visible:ring-teal-500"
                title="Öğrendim olarak işaretle ve listeden kaldır"
                aria-label={`${w.en} kelimesini öğrendim olarak işaretle ve listeden kaldır`}
              >
                <Check size={17} />
              </button>
            </li>
          ))}
        </ul>
      </>
    )}
  </div>
);

export default MistakesView;
