import React from 'react';
import { BookOpen, ChevronRight, Headphones, PenLine, Swords } from 'lucide-react';
import { ViewState } from '../types';

interface QuickMenuProps {
  onSelect: (view: ViewState) => void;
  onClose: () => void;
}

const ITEMS = [
  { view: ViewState.DUEL, title: 'Canlı Düello', desc: 'Arkadaşınla gerçek zamanlı kelime yarışı', Icon: Swords, color: 'bg-blue-600' },
  { view: ViewState.GRAMMAR, title: 'Gramer Pratiği', desc: 'Cümlelerdeki fiil boşluklarını doldur', Icon: PenLine, color: 'bg-blue-600' },
  { view: ViewState.READING, title: 'Okuma & Dinleme', desc: 'Hikaye oku, dinle, soruları çöz', Icon: Headphones, color: 'bg-teal-600' },
  { view: ViewState.DECKS, title: 'Kelime Grupları', desc: 'Gruplarını ve hazır setleri aç', Icon: BookOpen, color: 'bg-slate-600' },
];

// Mobil alt bardaki "+" butonunun açtığı menü
const QuickMenu: React.FC<QuickMenuProps> = ({ onSelect, onClose }) => (
  <div className="md:hidden fixed inset-0 z-50 flex flex-col" role="dialog" aria-modal="true" aria-label="Çalışma menüsü">
    <div className="absolute inset-0 bg-black/60 backdrop-blur-sm animate-fade-in" onClick={onClose} />
    <div className="mt-auto relative bg-white dark:bg-slate-900 rounded-t-3xl border-t border-slate-200 dark:border-slate-800 animate-slide-up safe-area-inset-bottom">
      <div className="p-5">
        <div className="w-10 h-1 bg-slate-300 dark:bg-slate-700 rounded-full mx-auto mb-4" />
        <h2 className="text-sm font-bold text-slate-900 dark:text-white mb-3">Ne çalışmak istersin?</h2>
        <div className="space-y-2">
          {ITEMS.map(({ view, title, desc, Icon, color }) => (
            <button
              key={view}
              type="button"
              onClick={() => onSelect(view)}
              className="w-full flex items-center gap-3 p-3 rounded-2xl bg-slate-50 dark:bg-slate-800 text-left active:scale-98 transition-all"
            >
              <span className={`w-9 h-9 rounded-xl text-white flex items-center justify-center shrink-0 ${color}`}>
                <Icon size={18} />
              </span>
              <span className="min-w-0 flex-1">
                <span className="block text-xs font-bold text-slate-900 dark:text-white">{title}</span>
                <span className="block text-xs text-slate-500 truncate">{desc}</span>
              </span>
              <ChevronRight size={16} className="shrink-0 text-slate-400" />
            </button>
          ))}
        </div>
        <button type="button" onClick={onClose} className="w-full mt-3 py-2.5 text-slate-500 text-xs font-semibold">
          Kapat
        </button>
      </div>
    </div>
  </div>
);

export default QuickMenu;
