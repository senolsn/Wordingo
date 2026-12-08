import React from 'react';
import {
  BookOpen,
  Briefcase,
  ChevronRight,
  Cpu,
  GraduationCap,
  MessageCircle,
  Plane,
  Sparkles,
  Target,
} from 'lucide-react';
import { ViewState } from '../types';

interface ReadySetsProps {
  onOpen: (view: ViewState) => void;
}

// Sınıflar Tailwind tarafından görülebilsin diye tam metin olarak yazılır
const TONES = {
  blue: 'bg-blue-600',
  emerald: 'bg-emerald-600',
  sky: 'bg-sky-700',
  violet: 'bg-violet-600',
  amber: 'bg-amber-600',
  slate: 'bg-blue-900',
  teal: 'bg-teal-600',
  cyan: 'bg-cyan-700',
};

const SETS = [
  { view: ViewState.IRREGULAR_VERBS, title: 'Irregular Verbs', tag: '90+', desc: 'V1, V2 ve V3 halleri', Icon: Sparkles, tone: TONES.blue },
  { view: ViewState.PHRASAL_VERBS, title: 'Phrasal Verbs', tag: '70+', desc: 'Örnek cümleli kalıplar', Icon: BookOpen, tone: TONES.emerald },
  { view: ViewState.A1_WORDS, title: 'A1 Başlangıç', tag: '80', desc: 'Aile, yiyecek, günlük fiiller', Icon: BookOpen, tone: TONES.sky },
  { view: ViewState.A2_WORDS, title: 'A2 Temel', tag: '80', desc: 'Seyahat, sağlık, alışveriş, iş', Icon: GraduationCap, tone: TONES.violet },
  { view: ViewState.OXFORD_3000, title: 'Oxford 3000', tag: 'Çekirdek', desc: 'A1-B2 temel kelimeler', Icon: Target, tone: TONES.amber },
  { view: ViewState.YDS_WORDS, title: 'YDS Sık Çıkanlar', tag: 'Akademik', desc: 'Sınav kelimeleri & eş anlamlar', Icon: GraduationCap, tone: TONES.sky },
  { view: ViewState.BUSINESS_ENGLISH, title: 'İş İngilizcesi', tag: 'Business', desc: 'Toplantı, yönetim & finans', Icon: Briefcase, tone: TONES.slate },
  { view: ViewState.TRAVEL_WORDS, title: 'Seyahat İngilizcesi', tag: 'Gezi & Tatil', desc: 'Havalimanı, otel & ulaşım', Icon: Plane, tone: TONES.teal },
  { view: ViewState.DAILY_WORDS, title: 'Günlük Kalıplar', tag: 'Deyimler', desc: 'Pratik ifadeler & popüler kalıplar', Icon: MessageCircle, tone: TONES.violet },
  { view: ViewState.TECH_WORDS, title: 'Yazılım & Teknoloji', tag: 'Tech & IT', desc: 'Geliştirici, bulut & bilişim', Icon: Cpu, tone: TONES.cyan },
];

const ReadySets: React.FC<ReadySetsProps> = ({ onOpen }) => (
  <div>
    <p className="text-xs text-slate-500 dark:text-slate-400 mb-3 px-1">
      Statik, hızlı ve çevrim dışı kelime setleri · {SETS.length} modül
    </p>
    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
      {SETS.map(({ view, title, tag, desc, Icon, tone }) => (
        <button
          key={view}
          type="button"
          onClick={() => onOpen(view)}
          className={`relative overflow-hidden text-left rounded-3xl p-3.5 flex flex-col items-start gap-2.5 text-white active:scale-[0.98] transition-transform ${tone}`}
        >
          <span aria-hidden="true" className="absolute -right-8 -bottom-10 w-36 h-36 rounded-full bg-white/10" />
          <Icon aria-hidden="true" size={54} className="absolute right-4 bottom-4 text-white/25" />
          <span className="px-3 py-1 rounded-full bg-white/20 text-xs font-semibold">{tag}</span>
          <span className="relative">
            <span className="block font-display text-xl font-extrabold leading-tight">{title}</span>
            <span className="block text-[13px] text-white/85 mt-0.5">{desc}</span>
          </span>
          <span className="relative mt-auto inline-flex items-center gap-1 min-h-[36px] px-4 rounded-full bg-white text-slate-900 dark:text-slate-950 text-[13px] font-bold">
            Çalışmaya başla
            <ChevronRight size={15} />
          </span>
        </button>
      ))}
    </div>
  </div>
);

export default ReadySets;
