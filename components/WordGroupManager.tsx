import React, { useState, useRef, useMemo } from 'react';
import { WordGroup, Word, ViewState } from '../types';
import ReadySets from './ReadySets';
import {
  Plus,
  Upload,
  Wand2,
  FileDown,
  Trash2,
  BookOpen,
  Loader2,
  X,
  Sparkles,
  Search,
  Star,
  Play,
  Pencil,
  AlertCircle
} from 'lucide-react';
import { generateWordGroup } from '../services/geminiService';
import { LanguageBadge } from './LanguageBadge';

interface WordGroupManagerProps {
  groups: WordGroup[];
  onSelectGroup: (group: WordGroup) => void;
  onDeleteGroup: (id: string) => void;
  onCreateGroup: (group: WordGroup) => void;
  onStartQuiz: (group: WordGroup) => void;
  onStartFlashcard: (group: WordGroup) => void;
  onStartMistakesQuiz?: () => void;
  totalMistakes?: number;
  tab: 'mine' | 'ready';
  onTabChange: (tab: 'mine' | 'ready') => void;
  onOpenSet: (view: ViewState) => void;
}

const LEVELS = ['A1', 'A2', 'B1', 'B2', 'C1', 'C2'];

// Kart zeminleri sırayla döner; sınıflar Tailwind görsün diye tam yazılır
const CARD_COLORS = ['bg-blue-600', 'bg-teal-600', 'bg-violet-600', 'bg-blue-900'];

const WordGroupManager: React.FC<WordGroupManagerProps> = ({
  groups,
  onSelectGroup,
  onDeleteGroup,
  onCreateGroup,
  onStartQuiz,
  onStartFlashcard,
  onStartMistakesQuiz,
  totalMistakes = 0,
  tab,
  onTabChange,
  onOpenSet
}) => {
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [showAIModal, setShowAIModal] = useState(false);
  const [isGenerating, setIsGenerating] = useState(false);

  const [searchQuery, setSearchQuery] = useState('');
  const [selectedFilter, setSelectedFilter] = useState<'all' | 'A1-A2' | 'B1-B2' | 'C1-C2' | 'ai'>('all');

  const [newGroupName, setNewGroupName] = useState('');
  const [aiTopic, setAiTopic] = useState('');
  const [aiLevel, setAiLevel] = useState('A1');
  const [aiCount, setAiCount] = useState(10);
  const [aiError, setAiError] = useState<string | null>(null);

  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleManualCreate = () => {
    if (!newGroupName.trim()) return;
    const newGroup: WordGroup = {
      id: Math.random().toString(36).substr(2, 9),
      name: newGroupName,
      description: 'Manuel Liste',
      level: 'Mix',
      words: [],
      createdAt: Date.now()
    };
    onCreateGroup(newGroup);
    setNewGroupName('');
    setShowCreateModal(false);
  };

  const handleDownloadTemplate = () => {
    const csvContent = "data:text/csv;charset=utf-8,EN,TR\napple,elma\nrun,koşmak";
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", "kelime_sablonu.csv");
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (evt) => {
      const text = evt.target?.result as string;
      const lines = text.split('\n');
      const words: Word[] = [];

      for (let i = 1; i < lines.length; i++) {
        const line = lines[i].trim();
        if (!line) continue;
        const [en, tr] = line.split(',');
        if (en && tr) {
          words.push({
            id: Math.random().toString(36).substr(2, 9),
            en: en.trim(),
            tr: tr.trim()
          });
        }
      }

      if (words.length > 0) {
        const newGroup: WordGroup = {
          id: Math.random().toString(36).substr(2, 9),
          name: file.name.replace('.csv', '').replace('.xlsx', ''),
          description: 'Excel/CSV',
          level: 'Mix',
          words: words,
          createdAt: Date.now()
        };
        onCreateGroup(newGroup);
      }
    };
    reader.readAsText(file);
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const handleAIGenerate = async () => {
    if (!aiTopic) return;
    setIsGenerating(true);
    try {
      const generatedWords = await generateWordGroup(aiTopic, aiLevel, aiCount);
      const newGroup: WordGroup = {
        id: Math.random().toString(36).substr(2, 9),
        name: `${aiTopic} (${aiLevel})`,
        description: 'AI Generated',
        level: aiLevel,
        words: generatedWords,
        createdAt: Date.now()
      };
      onCreateGroup(newGroup);
      setShowAIModal(false);
      setAiTopic('');
      setAiError(null);
    } catch (error) {
      console.error("AI Generation error:", error);
      setAiError("Yapay zeka ile kelimeler üretilirken bir sorun oluştu. Lütfen bağlantınızı kontrol edip tekrar deneyin.");
    } finally {
      setIsGenerating(false);
    }
  };

  // Filtered groups
  const filteredGroups = useMemo(() => {
    return groups.filter((group) => {
      const matchesSearch =
        group.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        group.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
        group.words.some(
          (w) =>
            w.en.toLowerCase().includes(searchQuery.toLowerCase()) ||
            w.tr.toLowerCase().includes(searchQuery.toLowerCase())
        );

      if (!matchesSearch) return false;

      if (selectedFilter === 'A1-A2') {
        return group.level === 'A1' || group.level === 'A2';
      }
      if (selectedFilter === 'B1-B2') {
        return group.level === 'B1' || group.level === 'B2';
      }
      if (selectedFilter === 'C1-C2') {
        return group.level === 'C1' || group.level === 'C2';
      }
      if (selectedFilter === 'ai') {
        return group.description === 'AI Generated';
      }
      return true;
    });
  }, [groups, searchQuery, selectedFilter]);

  return (
    <div className="min-h-screen pb-mobile-nav">
      {/* Gruplarım / Hazır Setler sekmeleri */}
      <div className="max-w-4xl mx-auto px-4 sm:px-6 pt-5">
        <div className="grid grid-cols-2 gap-1 p-1 rounded-full bg-slate-200/70 dark:bg-slate-800" role="tablist">
          {([['mine', 'Gruplarım'], ['ready', 'Hazır Setler']] as const).map(([key, label]) => (
            <button
              key={key}
              type="button"
              role="tab"
              aria-selected={tab === key}
              onClick={() => onTabChange(key)}
              className={`min-h-[40px] rounded-full font-display text-sm font-extrabold transition-colors ${
                tab === key
                  ? 'bg-blue-600 text-white'
                  : 'text-slate-500 dark:text-slate-400'
              }`}
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      {tab === 'ready' ? (
        <div className="max-w-4xl mx-auto px-4 sm:px-6 pt-4">
          <ReadySets onOpen={onOpenSet} />
        </div>
      ) : (
      <>
      {/* Top Search & Filter Bar */}
      <div className="max-w-4xl mx-auto px-4 sm:px-6 pt-3 pb-2">
        {/* Search Input */}
        <div className="relative mb-3.5">
          <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none text-slate-400">
            <Search size={17} />
          </div>
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Kelime grubu veya kelime arayın..."
            className="w-full pl-11 pr-10 min-h-[44px] rounded-full bg-white dark:bg-slate-900 text-slate-900 dark:text-white placeholder-slate-400 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/40 shadow-sm dark:shadow-none"
          />
          {searchQuery && (
            <button
              onClick={() => setSearchQuery('')}
              className="absolute inset-y-0 right-0 pr-3 flex items-center text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"
            >
              <X size={15} />
            </button>
          )}
        </div>

        {/* Filter Pills */}
        <div className="flex items-center gap-2 overflow-x-auto pb-1 hide-scrollbar">
          {([
            ['all', `Tümü (${groups.length})`],
            ['A1-A2', 'A1 - A2'],
            ['B1-B2', 'B1 - B2'],
            ['C1-C2', 'C1 - C2'],
            ['ai', 'AI Grup'],
          ] as const).map(([key, label]) => (
            <button
              key={key}
              type="button"
              onClick={() => setSelectedFilter(key)}
              aria-pressed={selectedFilter === key}
              className={`min-h-[36px] px-3.5 rounded-full text-[13px] font-semibold shrink-0 flex items-center gap-1.5 transition-colors ${
                selectedFilter === key
                  ? 'bg-blue-600 text-white'
                  : 'bg-slate-200/70 dark:bg-slate-800 text-slate-600 dark:text-slate-300'
              }`}
            >
              {key === 'ai' && <Sparkles size={13} />}
              {label}
            </button>
          ))}
        </div>
      </div>

      {/* Main Content Area */}
      <div className="max-w-4xl mx-auto px-4 sm:px-6 space-y-6 pt-2">
        {/* Başlık ve kelime grubu ekleme butonları */}
        <div className="flex items-center justify-between">
          <div className="hidden sm:block">
            <h1 className="text-xl font-bold tracking-tight text-slate-900 dark:text-white">
              Kelime Grupları
            </h1>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              {groups.length} kayıtlı grup · Çalışmak istediğiniz kelime grubunu seçin
            </p>
          </div>

          <div className="grid grid-cols-3 gap-2.5 w-full sm:flex sm:w-auto sm:items-center">
            {[
              { label: 'Manuel Ekle', Icon: Plus, color: 'bg-teal-600', onClick: () => setShowCreateModal(true) },
              { label: 'Excel Yükle', Icon: Upload, color: 'bg-violet-600', onClick: () => fileInputRef.current?.click() },
              { label: 'AI ile Üret', Icon: Wand2, color: 'bg-blue-600', onClick: () => setShowAIModal(true) },
            ].map(({ label, Icon, color, onClick }) => (
              <button
                key={label}
                type="button"
                onClick={onClick}
                className={`relative overflow-hidden flex flex-col sm:flex-row items-center justify-center gap-2 min-h-[68px] sm:min-h-[40px] px-3 sm:px-4 rounded-2xl sm:rounded-full text-white text-xs sm:text-[13px] font-bold active:scale-95 transition-transform ${color}`}
              >
                <span aria-hidden="true" className="sm:hidden absolute -right-5 -bottom-6 w-16 h-16 rounded-full bg-white/10" />
                <Icon size={16} />
                {label}
              </button>
            ))}
          </div>
        </div>

        {/* ALL DECKS (Clean, calm list cards matching reference image) */}
        <div>
          <div className="mb-2.5 px-1">
            <h2 className="text-sm font-semibold text-slate-500 dark:text-slate-400">
              {searchQuery ? `Arama Sonuçları (${filteredGroups.length})` : 'Tüm Kelime Grupları'}
            </h2>
          </div>

          {filteredGroups.length === 0 ? (
            <div className="py-14 bg-white dark:bg-slate-900 rounded-2xl border border-dashed border-slate-200 dark:border-slate-800 text-center px-4">
              <BookOpen size={24} className="text-slate-400 mx-auto mb-2" />
              <h3 className="text-sm font-semibold text-slate-800 dark:text-slate-200 mb-1">
                {searchQuery ? 'Eşleşen kelime grubu bulunamadı' : 'Henüz kelime grubu oluşturmadınız'}
              </h3>
              <p className="text-xs text-slate-500 mb-4">
                {searchQuery
                  ? 'Farklı bir arama yapabilir veya yeni kelime grubu ekleyebilirsiniz.'
                  : 'AI ile otomatik veya manuel olarak ilk kelime grubunuzu ekleyin.'}
              </p>
              <button
                onClick={() => setShowAIModal(true)}
                className="inline-flex items-center gap-1.5 bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-xl text-xs font-semibold"
              >
                <Wand2 size={13} />
                AI ile Yeni Grup
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {filteredGroups.map((group, index) => (
                <article
                  key={group.id}
                  className={`relative overflow-hidden rounded-3xl p-3.5 flex flex-col gap-3 text-white ${CARD_COLORS[index % CARD_COLORS.length]}`}
                >
                  {/* Köşedeki yumuşak daireler yalnızca süs */}
                  <span aria-hidden="true" className="absolute -right-8 -bottom-10 w-36 h-36 rounded-full bg-white/10" />
                  <span aria-hidden="true" className="absolute right-14 -bottom-14 w-24 h-24 rounded-full bg-white/10" />

                  <div className="relative flex items-center justify-between gap-2">
                    <span className="px-3 py-1 rounded-full bg-white/20 text-xs font-semibold">
                      {!group.level || group.level === 'Mix' ? 'Karışık' : `${group.level} seviye`}
                    </span>
                    <div className="flex gap-1.5">
                      <button
                        type="button"
                        onClick={() => onSelectGroup(group)}
                        className="w-9 h-9 min-h-0 min-w-0 rounded-full bg-white/15 hover:bg-white/25 flex items-center justify-center active:scale-95 focus:outline-none focus-visible:ring-2 focus-visible:ring-white"
                        title="Grubu ve Kelimeleri Düzenle"
                        aria-label={`${group.name} grubunu düzenle`}
                      >
                        <Pencil size={15} />
                      </button>
                      <button
                        type="button"
                        onClick={() => onDeleteGroup(group.id)}
                        className="w-9 h-9 min-h-0 min-w-0 rounded-full bg-white/15 hover:bg-white/25 flex items-center justify-center active:scale-95 focus:outline-none focus-visible:ring-2 focus-visible:ring-white"
                        title="Kelime Grubunu Sil"
                        aria-label={`${group.name} grubunu sil`}
                      >
                        <Trash2 size={15} />
                      </button>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => onSelectGroup(group)}
                    className="relative text-left focus:outline-none focus-visible:ring-2 focus-visible:ring-white rounded-lg"
                    aria-label={`${group.name} grubunu incele ve düzenle`}
                  >
                    <span className="font-display text-xl font-extrabold leading-tight line-clamp-2 break-words">{group.name}</span>
                    <span className="flex items-center gap-2 mt-0.5 text-[13px] text-white/85">
                      {group.words.length} kelime
                      {(group.perfect_completion_count ?? 0) > 0 && (
                        <span
                          className="inline-flex items-center gap-1"
                          title={`${group.perfect_completion_count} kez sıfır hatayla kusursuz tamamlandı`}
                        >
                          <Star size={13} className="fill-amber-300 text-amber-300" />
                          {group.perfect_completion_count}
                        </span>
                      )}
                    </span>
                  </button>

                  <div className="relative mt-auto flex gap-2">
                    <button
                      type="button"
                      onClick={() => onStartQuiz(group)}
                      disabled={group.words.length < 1}
                      className="min-h-[38px] px-4 rounded-full bg-white text-slate-900 dark:text-slate-950 text-[13px] font-bold flex items-center justify-center gap-2 active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed focus:outline-none focus-visible:ring-2 focus-visible:ring-white"
                      title={group.words.length < 1 ? "Quiz başlatmak için gruba kelime ekleyin" : "Quiz Başlat"}
                      aria-label={`${group.name} grubunda quiz başlat`}
                    >
                      <Play size={13} className="fill-current" />
                      Quiz başlat
                    </button>
                    <button
                      type="button"
                      onClick={() => onStartFlashcard(group)}
                      disabled={group.words.length < 1}
                      className="min-h-[38px] px-4 rounded-full bg-white/20 hover:bg-white/30 text-[13px] font-semibold active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed focus:outline-none focus-visible:ring-2 focus-visible:ring-white"
                      title={group.words.length < 1 ? "Pratik için gruba kelime ekleyin" : "Kelime Kartı Pratiği"}
                      aria-label={`${group.name} grubunda flashcard pratiği başlat`}
                    >
                      Pratik
                    </button>
                  </div>
                </article>
              ))}
            </div>
          )}
        </div>
      </div>

      </>
      )}

      {/* Manual Create Modal */}
      {showCreateModal && (
        <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4">
          <div
            className="absolute inset-0 bg-black/60 backdrop-blur-sm animate-fade-in"
            onClick={() => setShowCreateModal(false)}
          />
          <div className="relative w-full sm:max-w-md bg-white dark:bg-slate-900 border-t sm:border border-slate-200 dark:border-slate-800 rounded-t-3xl sm:rounded-2xl p-5 animate-slide-up sm:animate-scale-in safe-area-inset-bottom shadow-xl">
            <h2 className="text-base font-bold text-slate-900 dark:text-white mb-3">Yeni Kelime Grubu</h2>
            <div className="mb-4">
              <label className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1">
                Kelime Grubu Adı
              </label>
              <input
                type="text"
                className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white text-xs focus:outline-none focus:ring-2 focus:ring-blue-500"
                placeholder="Örn: Günlük Konuşma Fiilleri"
                value={newGroupName}
                onChange={(e) => setNewGroupName(e.target.value)}
                autoFocus
              />
            </div>
            <div className="flex gap-2">
              <button
                onClick={() => setShowCreateModal(false)}
                className="flex-1 py-2.5 text-slate-600 dark:text-slate-400 text-xs font-medium rounded-xl bg-slate-100 hover:bg-slate-200 dark:bg-slate-800"
              >
                İptal
              </button>
              <button
                onClick={handleManualCreate}
                disabled={!newGroupName.trim()}
                className="flex-1 py-2.5 bg-blue-600 hover:bg-blue-700 disabled:opacity-50 text-white rounded-xl text-xs font-semibold"
              >
                Oluştur
              </button>
            </div>
          </div>
        </div>
      )}

      {/* AI Generate Modal */}
      {showAIModal && (
        <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4">
          <div
            className="absolute inset-0 bg-black/60 backdrop-blur-sm animate-fade-in"
            onClick={() => !isGenerating && setShowAIModal(false)}
          />
          <div className="relative w-full sm:max-w-md bg-white dark:bg-slate-900 border-t sm:border border-slate-200 dark:border-slate-800 rounded-t-3xl sm:rounded-2xl p-5 animate-slide-up sm:animate-scale-in safe-area-inset-bottom shadow-xl">
            <div className="flex items-center gap-2.5 mb-4">
              <div className="w-8 h-8 rounded-xl bg-blue-50 dark:bg-blue-950/50 text-blue-600 flex items-center justify-center">
                <Wand2 size={16} />
              </div>
              <div>
                <h2 className="text-sm font-bold text-slate-900 dark:text-white">AI Kelime Oluşturucu</h2>
                <p className="text-xs text-slate-500">Konu ve seviyeye göre liste hazırla</p>
              </div>
            </div>

            {aiError && (
              <div className="mb-3 p-3 rounded-xl bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-900/50 text-rose-600 dark:text-rose-400 text-xs flex items-center gap-2 animate-shake">
                <AlertCircle size={15} className="shrink-0" />
                <span>{aiError}</span>
              </div>
            )}

            <div className="space-y-3 mb-4">
              <div>
                <label className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1">
                  Konu / Tema
                </label>
                <input
                  type="text"
                  className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white text-xs focus:outline-none focus:ring-2 focus:ring-blue-500"
                  placeholder="Örn: Restoranda Yemek, İş Görüşmesi..."
                  value={aiTopic}
                  onChange={(e) => setAiTopic(e.target.value)}
                  autoFocus
                />
              </div>

              <div className="grid grid-cols-2 gap-2.5">
                <div>
                  <label className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1">
                    Seviye
                  </label>
                  <select
                    value={aiLevel}
                    onChange={(e) => setAiLevel(e.target.value)}
                    className="w-full px-3 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white text-xs font-medium focus:outline-none focus:ring-2 focus:ring-blue-500"
                  >
                    {LEVELS.map((lvl) => {
                      const desc = lvl === 'A1' ? 'A1 - Başlangıç' : lvl === 'A2' ? 'A2 - Temel' : lvl === 'B1' ? 'B1 - Orta' : lvl === 'B2' ? 'B2 - İyi' : lvl === 'C1' ? 'C1 - İleri' : lvl === 'C2' ? 'C2 - Yetkin' : 'Karışık Seviye';
                      return (
                        <option key={lvl} value={lvl}>
                          {desc}
                        </option>
                      );
                    })}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1">
                    Kelime Sayısı
                  </label>
                  <select
                    value={aiCount}
                    onChange={(e) => setAiCount(Number(e.target.value))}
                    className="w-full px-3 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white text-xs font-medium focus:outline-none focus:ring-2 focus:ring-blue-500"
                  >
                    <option value={5}>5 Kelime</option>
                    <option value={10}>10 Kelime</option>
                    <option value={15}>15 Kelime</option>
                    <option value={20}>20 Kelime</option>
                  </select>
                </div>
              </div>
            </div>

            <div className="flex items-center justify-between gap-2 pt-1">
              <button
                onClick={handleDownloadTemplate}
                className="text-xs text-slate-500 hover:text-slate-700 flex items-center gap-1"
              >
                <FileDown size={13} />
                <span>CSV Şablonu</span>
              </button>

              <div className="flex gap-2">
                <button
                  onClick={() => setShowAIModal(false)}
                  disabled={isGenerating}
                  className="py-2 px-3 text-slate-600 dark:text-slate-400 text-xs font-medium rounded-xl bg-slate-100 dark:bg-slate-800"
                >
                  İptal
                </button>
                <button
                  onClick={handleAIGenerate}
                  disabled={isGenerating || !aiTopic.trim()}
                  className="py-2 px-4 bg-blue-600 hover:bg-blue-700 disabled:opacity-50 text-white rounded-xl text-xs font-semibold flex items-center gap-1.5"
                >
                  {isGenerating ? (
                    <>
                      <Loader2 size={13} className="animate-spin" />
                      <span>Üretiliyor...</span>
                    </>
                  ) : (
                    <span>Üret</span>
                  )}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Hidden file input */}
      <input
        type="file"
        ref={fileInputRef}
        accept=".csv"
        className="hidden"
        onChange={handleFileUpload}
      />
    </div>
  );
};

export default WordGroupManager;
