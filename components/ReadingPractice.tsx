import React, { useState, useEffect, useRef, useMemo, useCallback } from 'react';
import {
  ArrowLeft, Loader2, AlertCircle, Volume2, Play, Pause, Square, SkipBack, SkipForward,
  Eye, EyeOff, BookOpen, Headphones, Check, X, RotateCcw, Sparkles, Bookmark, BookmarkCheck, Trash2,
} from 'lucide-react';
import { ReadingStory } from '../types';
import { generateReadingStory, ReadingLength } from '../services/geminiService';
import { getSavedStories, saveStory, deleteSavedStory, findSavedStory, SavedStory } from '../services/savedStoriesService';
import { speakEnglish, stopSpeaking, getStoredAccent, setStoredAccent, TTSAccent } from '../services/ttsService';

interface ReadingPracticeProps {
  onExit: () => void;
  onRecordStudyTime?: (minutes: number, details?: any) => void;
  userId?: string;
}

const LEVELS = ['A1', 'A2', 'B1', 'B2', 'C1', 'C2'];

const TOPICS = [
  'Seyahat', 'Teknoloji', 'Doğa', 'Yemek', 'Spor', 'Sağlık',
  'İş Hayatı', 'Okul', 'Gizem', 'Macera', 'Bilim', 'Tarih',
];

const LENGTHS: { id: ReadingLength; label: string }[] = [
  { id: 'short', label: 'Kısa' },
  { id: 'medium', label: 'Orta' },
  { id: 'long', label: 'Uzun' },
];

const RATES = [0.7, 0.88, 1.05];
const RATE_LABELS = ['Yavaş', 'Normal', 'Hızlı'];

type Phase = 'setup' | 'generating' | 'reading';

const chipClass = (active: boolean) =>
  `min-h-[44px] px-3 py-2 rounded-xl border text-xs font-bold transition-colors active:scale-95 focus:outline-none focus-visible:ring-2 focus-visible:ring-teal-500 ${
    active
      ? 'bg-teal-600 border-teal-600 text-white'
      : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-200 hover:border-teal-400 dark:hover:border-teal-500'
  }`;

const controlBtn =
  'w-11 h-11 rounded-2xl flex items-center justify-center bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:bg-slate-200 dark:hover:bg-slate-700 disabled:opacity-40 transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-teal-500';

// Paragrafı noktalama işaretlerinden cümlelere böler
const splitSentences = (text: string): string[] =>
  (text.match(/[^.!?]+[.!?]+["')\]]*|[^.!?]+$/g) || [text]).map((s) => s.trim()).filter(Boolean);

const ReadingPractice: React.FC<ReadingPracticeProps> = ({ onExit, onRecordStudyTime, userId }) => {
  const [phase, setPhase] = useState<Phase>('setup');
  const [level, setLevel] = useState('B1');
  const [topic, setTopic] = useState(TOPICS[0]);
  const [customTopic, setCustomTopic] = useState('');
  const [length, setLength] = useState<ReadingLength>('medium');
  const [error, setError] = useState<string | null>(null);

  const [story, setStory] = useState<ReadingStory | null>(null);
  const [savedStories, setSavedStories] = useState<SavedStory[]>(() => getSavedStories(userId));
  const isSaved = !!story && savedStories.some((s) => s.story.title === story.title && s.story.paragraphs[0] === story.paragraphs[0]);
  const [tab, setTab] = useState<'read' | 'quiz'>('read');
  const [showText, setShowText] = useState(true);
  const [accent, setAccent] = useState<TTSAccent>(getStoredAccent());
  const [rateIdx, setRateIdx] = useState(1);

  const [playing, setPlaying] = useState(false);
  const [currentSentence, setCurrentSentence] = useState(0);

  const [quizAnswers, setQuizAnswers] = useState<Record<string, string>>({});
  const [recorded, setRecorded] = useState(false);

  const startTimeRef = useRef(Date.now());
  const requestRef = useRef(0);
  const playTokenRef = useRef(0);
  const sentenceRefs = useRef<(HTMLSpanElement | null)[]>([]);

  // Hikayeyi düz cümle listesine çevir (paragraf bilgisiyle)
  const sentences = useMemo(() => {
    if (!story) return [];
    const list: { text: string; para: number }[] = [];
    story.paragraphs.forEach((p, pi) => splitSentences(p).forEach((text) => list.push({ text, para: pi })));
    return list;
  }, [story]);

  const stopPlayback = useCallback(() => {
    playTokenRef.current++;
    stopSpeaking();
    setPlaying(false);
  }, []);

  // Çıkışta konuşmayı ve bekleyen istekleri iptal et
  useEffect(() => () => {
    requestRef.current++;
    playTokenRef.current++;
    stopSpeaking();
  }, []);

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [phase]);

  // Okunan cümleyi görünür tut
  useEffect(() => {
    if (playing) sentenceRefs.current[currentSentence]?.scrollIntoView({ block: 'center', behavior: 'smooth' });
  }, [currentSentence, playing]);

  const playFrom = useCallback(
    (index: number) => {
      if (sentences.length === 0) return;
      const token = ++playTokenRef.current;
      setPlaying(true);

      const speakAt = (i: number) => {
        if (token !== playTokenRef.current) return;
        if (i >= sentences.length) {
          setPlaying(false);
          setCurrentSentence(0);
          return;
        }
        setCurrentSentence(i);
        let advanced = false;
        const next = () => {
          if (advanced || token !== playTokenRef.current) return;
          advanced = true;
          speakAt(i + 1);
        };
        speakEnglish(sentences[i].text, {
          accent,
          rate: RATES[rateIdx],
          onEnd: next,
          onError: () => {
            if (token !== playTokenRef.current) return;
            playTokenRef.current++;
            setPlaying(false);
          },
        });
      };

      speakAt(index);
    },
    [sentences, accent, rateIdx]
  );

  const togglePlay = () => {
    if (playing) stopPlayback();
    else playFrom(currentSentence);
  };

  const jump = (delta: number) => {
    const target = Math.min(sentences.length - 1, Math.max(0, currentSentence + delta));
    setCurrentSentence(target);
    if (playing) playFrom(target);
  };

  const fullStop = () => {
    stopPlayback();
    setCurrentSentence(0);
  };

  // Hız/aksan değişince çalan sesi yeni ayarla sürdür
  const changeRate = (idx: number) => {
    setRateIdx(idx);
  };
  useEffect(() => {
    if (playing) playFrom(currentSentence);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [rateIdx, accent]);

  const changeAccent = (a: TTSAccent) => {
    setStoredAccent(a);
    setAccent(a);
  };

  const finalTopic = customTopic.trim() || topic;

  const startStory = (result: ReadingStory) => {
    setStory(result);
    setTab('read');
    setShowText(true);
    setQuizAnswers({});
    setCurrentSentence(0);
    setRecorded(false);
    startTimeRef.current = Date.now();
    setPhase('reading');
  };

  const toggleSave = () => {
    if (!story) return;
    const existing = findSavedStory(story, userId);
    setSavedStories(existing ? deleteSavedStory(existing.id, userId) : saveStory(story, userId));
  };

  const generate = async () => {
    const requestId = ++requestRef.current;
    setError(null);
    setPhase('generating');
    try {
      const result = await generateReadingStory(finalTopic, level, length);
      if (requestId !== requestRef.current) return;
      startStory(result);
    } catch (err) {
      if (requestId !== requestRef.current) return;
      console.error('Failed to generate reading story', err);
      setError(
        (err as { status?: number })?.status === 429
          ? 'Yapay zeka kullanım kotası doldu. Biraz sonra veya yarın tekrar deneyin.'
          : 'Hikaye oluşturulurken bir sorun oluştu. Lütfen tekrar deneyin.'
      );
      setPhase('setup');
    }
  };

  const cancelGeneration = () => {
    requestRef.current++;
    setPhase('setup');
  };

  const backToSetup = () => {
    stopPlayback();
    setPhase('setup');
  };

  const recordSession = () => {
    if (recorded || !story || !onRecordStudyTime) return;
    setRecorded(true);
    const minutes = Math.max(1, Math.round((Date.now() - startTimeRef.current) / 60000));
    const words = story.paragraphs.join(' ').split(/\s+/).length;
    onRecordStudyTime(minutes, {
      type: 'reading',
      title: `Okuma: ${story.title}`,
      wordsCount: words,
      groupCompleted: true,
    });
  };

  const answeredAll = story ? story.questions.length > 0 && story.questions.every((q) => quizAnswers[q.id]) : false;
  useEffect(() => {
    if (answeredAll) recordSession();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [answeredAll]);

  const handleExit = () => {
    stopPlayback();
    // Soruları çözmese bile okuma/dinleme süresi kaydedilir
    if (story && !recorded && Date.now() - startTimeRef.current > 30000) recordSession();
    onExit();
  };

  const pageClass =
    'min-h-screen flex flex-col bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 safe-area-inset-top safe-area-inset-bottom';

  const header = (title: string, onBack: () => void, label: string, action?: React.ReactNode) => (
    <div className="flex items-center px-4 py-3 border-b border-slate-200/80 dark:border-slate-800/80 bg-white/80 dark:bg-slate-900/80 backdrop-blur-md">
      <button onClick={onBack} aria-label={label} title={label} className="flex items-center justify-center w-11 h-11 rounded-2xl bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:bg-slate-200 dark:hover:bg-slate-700 transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-teal-500">
        <ArrowLeft size={18} />
      </button>
      <span className="font-bold text-sm mx-auto px-2 truncate max-w-[240px] text-center">{title}</span>
      <div className="w-11 h-11 shrink-0">{action}</div>
    </div>
  );

  if (phase === 'setup') {
    return (
      <div className={pageClass}>
        {header('Okuma & Dinleme', handleExit, "Dashboard'a dön")}
        <div className="flex-1 px-4 sm:px-6 max-w-lg mx-auto w-full py-6 pb-mobile-nav space-y-6">
          {error && (
            <div role="alert" className="p-4 rounded-2xl bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-900/50 flex items-center gap-3 text-rose-600 dark:text-rose-400 text-xs">
              <AlertCircle size={18} className="shrink-0" />
              <span>{error}</span>
            </div>
          )}

          <fieldset>
            <legend className="text-sm font-bold mb-2">Seviye</legend>
            <div className="grid grid-cols-6 gap-1.5">
              {LEVELS.map((l) => (
                <button key={l} type="button" aria-pressed={level === l} onClick={() => setLevel(l)} className={chipClass(level === l)}>{l}</button>
              ))}
            </div>
          </fieldset>

          <fieldset>
            <legend className="text-sm font-bold mb-2">Konu</legend>
            <div className="grid grid-cols-3 gap-2">
              {TOPICS.map((t) => (
                <button key={t} type="button" aria-pressed={!customTopic.trim() && topic === t} onClick={() => { setTopic(t); setCustomTopic(''); }} className={chipClass(!customTopic.trim() && topic === t)}>{t}</button>
              ))}
            </div>
            <input
              type="text"
              value={customTopic}
              onChange={(e) => setCustomTopic(e.target.value)}
              maxLength={60}
              placeholder="Kendi konunu yaz (örn. Uzay)"
              aria-label="Özel konu"
              className="mt-3 w-full min-h-[44px] px-3 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-xs focus:outline-none focus:ring-2 focus:ring-teal-500"
            />
          </fieldset>

          <fieldset>
            <legend className="text-sm font-bold mb-2">Uzunluk</legend>
            <div className="grid grid-cols-3 gap-2">
              {LENGTHS.map((l) => (
                <button key={l.id} type="button" aria-pressed={length === l.id} onClick={() => setLength(l.id)} className={chipClass(length === l.id)}>{l.label}</button>
              ))}
            </div>
          </fieldset>

          <button onClick={generate} className="w-full bg-teal-600 hover:bg-teal-700 text-white font-bold py-3.5 rounded-2xl transition-all active:scale-98 text-xs flex items-center justify-center gap-2">
            <Sparkles size={16} /> Hikaye Oluştur
          </button>
          <p className="text-[11px] text-slate-500 dark:text-slate-400 text-center">Her hikaye 1 yapay zeka isteği kullanır. Kaydedilen hikayeler istek harcamaz.</p>

          {savedStories.length > 0 && (
            <section aria-labelledby="saved-h" className="space-y-2">
              <h2 id="saved-h" className="text-sm font-bold">Kaydedilen Hikayeler ({savedStories.length})</h2>
              <ul className="space-y-2">
                {savedStories.map((s) => (
                  <li key={s.id} className="flex items-center gap-2 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
                    <button onClick={() => startStory(s.story)} className="flex-1 min-w-0 min-h-[48px] px-3 py-2 text-left focus:outline-none focus-visible:ring-2 focus-visible:ring-teal-500 rounded-xl">
                      <span className="block text-sm font-bold truncate">{s.story.title}</span>
                      <span className="block text-[11px] text-slate-500 dark:text-slate-400 truncate">{s.story.level} · {s.story.topic}</span>
                    </button>
                    <button
                      onClick={() => { if (window.confirm('Bu hikaye silinsin mi?')) setSavedStories(deleteSavedStory(s.id, userId)); }}
                      aria-label={`${s.story.title} hikayesini sil`}
                      className="w-11 h-11 shrink-0 flex items-center justify-center rounded-xl text-slate-400 hover:text-rose-600 focus:outline-none focus-visible:ring-2 focus-visible:ring-teal-500"
                    >
                      <Trash2 size={16} />
                    </button>
                  </li>
                ))}
              </ul>
            </section>
          )}
        </div>
      </div>
    );
  }

  if (phase === 'generating') {
    return (
      <div className={pageClass}>
        {header('Okuma & Dinleme', cancelGeneration, 'İptal')}
        <div className="flex-1 flex flex-col items-center justify-center gap-4 px-6 text-center" role="status">
          <Loader2 size={32} className="animate-spin text-teal-600" />
          <p className="text-sm font-semibold">{level} seviyesinde “{finalTopic}” hikayesi yazılıyor…</p>
          <button onClick={cancelGeneration} className="text-xs font-semibold text-slate-500 hover:underline min-h-[44px]">İptal</button>
        </div>
      </div>
    );
  }

  if (!story) return null;

  const score = story.questions.filter((q) => quizAnswers[q.id] === q.answer).length;

  return (
    <div className={pageClass}>
      {header(story.title, backToSetup, 'Yeni hikaye seç', (
        <button
          onClick={toggleSave}
          aria-pressed={isSaved}
          aria-label={isSaved ? 'Kaydedildi' : 'Hikayeyi kaydet'}
          title={isSaved ? 'Kaydedildi' : 'Hikayeyi kaydet'}
          className={`sm:hidden w-11 h-11 rounded-2xl flex items-center justify-center transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-teal-500 ${isSaved ? 'bg-teal-600 text-white' : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200'}`}
        >
          {isSaved ? <BookmarkCheck size={18} /> : <Bookmark size={18} />}
        </button>
      ))}

      <div className="flex-1 px-4 sm:px-6 max-w-2xl mx-auto w-full py-5 pb-[calc(11rem+env(safe-area-inset-bottom,0px))] space-y-5">
        <div className="flex items-center gap-2 flex-wrap">
          <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-teal-50 dark:bg-teal-950/50 text-teal-700 dark:text-teal-300 border border-teal-200 dark:border-teal-800">{story.level}</span>
          <span className="text-[11px] text-slate-500 dark:text-slate-400">{story.topic}</span>
          {story.titleTr && <span className="text-[11px] text-slate-400">· {story.titleTr}</span>}
          <button
            onClick={toggleSave}
            aria-pressed={isSaved}
            className={`hidden sm:flex ml-auto min-h-[44px] px-3 rounded-xl text-[11px] font-bold items-center gap-1.5 focus:outline-none focus-visible:ring-2 focus-visible:ring-teal-500 ${isSaved ? 'bg-teal-600 text-white' : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200'}`}
          >
            {isSaved ? <BookmarkCheck size={14} /> : <Bookmark size={14} />}
            {isSaved ? 'Kaydedildi' : 'Kaydet'}
          </button>
        </div>

        <div role="tablist" className="grid grid-cols-2 gap-2">
          <button role="tab" aria-selected={tab === 'read'} onClick={() => setTab('read')} className={`${chipClass(tab === 'read')} flex items-center justify-center gap-1.5`}>
            <BookOpen size={14} /> Hikaye
          </button>
          <button role="tab" aria-selected={tab === 'quiz'} onClick={() => { setTab('quiz'); stopPlayback(); }} className={`${chipClass(tab === 'quiz')} flex items-center justify-center gap-1.5`}>
            <Check size={14} /> Sorular ({story.questions.length})
          </button>
        </div>

        {tab === 'read' && (
          <>
            <article className="space-y-4 text-[15px] leading-relaxed" lang="en">
              {!showText && (
                <p className="p-4 rounded-2xl border border-dashed border-slate-300 dark:border-slate-700 text-xs text-slate-500 dark:text-slate-400 text-center">
                  Metin gizli. Önce dinle, anlamaya çalış; sonra “Metni Göster” ile kontrol et.
                </p>
              )}
              {showText && story.paragraphs.map((_, pi) => {
                const items = sentences.map((s, i) => ({ ...s, i })).filter((s) => s.para === pi);
                return (
                  <p key={pi}>
                    {items.map((s) => (
                      <span
                        key={s.i}
                        ref={(el) => { sentenceRefs.current[s.i] = el; }}
                        onClick={() => { setCurrentSentence(s.i); playFrom(s.i); }}
                        className={`cursor-pointer rounded px-0.5 transition-colors ${
                          s.i === currentSentence && playing
                            ? 'bg-teal-200/70 dark:bg-teal-800/60'
                            : 'hover:bg-slate-200/60 dark:hover:bg-slate-800/60'
                        }`}
                      >
                        {s.text}{' '}
                      </span>
                    ))}
                  </p>
                );
              })}
            </article>

            {story.vocabulary.length > 0 && (
              <section aria-labelledby="vocab-h">
                <h2 id="vocab-h" className="text-sm font-bold mb-2">Önemli Kelimeler</h2>
                <ul className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  {story.vocabulary.map((v) => (
                    <li key={v.en} className="flex items-center justify-between gap-2 px-3 py-2 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
                      <span className="min-w-0">
                        <span className="block text-sm font-bold truncate">{v.en}</span>
                        <span className="block text-xs text-slate-500 dark:text-slate-400 truncate">{v.tr}</span>
                      </span>
                      <button onClick={() => speakEnglish(v.en, { accent })} aria-label={`${v.en} seslendir`} className="w-11 h-11 shrink-0 flex items-center justify-center rounded-xl text-teal-600 hover:bg-teal-50 dark:hover:bg-teal-950/40 focus:outline-none focus-visible:ring-2 focus-visible:ring-teal-500">
                        <Volume2 size={16} />
                      </button>
                    </li>
                  ))}
                </ul>
              </section>
            )}
          </>
        )}

        {tab === 'quiz' && (
          <section className="space-y-4">
            {story.questions.length === 0 && <p className="text-xs text-slate-500">Bu hikaye için soru üretilemedi.</p>}
            {story.questions.map((q, qi) => {
              const picked = quizAnswers[q.id];
              return (
                <div key={q.id} className="p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-3">
                  <p className="text-sm font-bold">{qi + 1}. {q.question}</p>
                  <div className="space-y-2">
                    {q.options.map((opt) => {
                      const isRight = opt === q.answer;
                      const state = !picked ? '' : isRight ? 'border-emerald-500 bg-emerald-50 dark:bg-emerald-950/40' : picked === opt ? 'border-rose-500 bg-rose-50 dark:bg-rose-950/40' : 'opacity-60';
                      return (
                        <button
                          key={opt}
                          disabled={!!picked}
                          onClick={() => setQuizAnswers((p) => ({ ...p, [q.id]: opt }))}
                          className={`w-full min-h-[44px] px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 text-left text-xs font-semibold flex items-center justify-between gap-2 focus:outline-none focus-visible:ring-2 focus-visible:ring-teal-500 ${state}`}
                        >
                          <span>{opt}</span>
                          {picked && isRight && <Check size={14} className="text-emerald-600 shrink-0" />}
                          {picked === opt && !isRight && <X size={14} className="text-rose-600 shrink-0" />}
                        </button>
                      );
                    })}
                  </div>
                  {picked && <p className="text-[11px] text-slate-500 dark:text-slate-400">{q.explanation}</p>}
                </div>
              );
            })}
            {answeredAll && (
              <div className="p-4 rounded-2xl bg-teal-50 dark:bg-teal-950/40 border border-teal-200 dark:border-teal-800 text-center space-y-3">
                <p className="text-sm font-bold">Sonuç: {score} / {story.questions.length}</p>
                <div className="flex gap-2">
                  <button onClick={() => { setQuizAnswers({}); setTab('read'); }} className={`${chipClass(false)} flex-1 flex items-center justify-center gap-1.5`}><RotateCcw size={14} /> Tekrar Oku</button>
                  <button onClick={backToSetup} className="flex-1 min-h-[44px] rounded-xl bg-teal-600 text-white text-xs font-bold">Yeni Hikaye</button>
                </div>
              </div>
            )}
          </section>
        )}
      </div>

      {tab === 'read' && (
        <div className="fixed bottom-0 inset-x-0 z-30 border-t border-slate-200 dark:border-slate-800 bg-white/95 dark:bg-slate-900/95 backdrop-blur-md px-4 pt-3 pb-[calc(1.25rem+env(safe-area-inset-bottom,0px))]">
          <div className="max-w-2xl mx-auto space-y-2">
            <div className="flex items-center justify-center gap-1.5 text-slate-500">
              <Headphones size={13} className="text-slate-400" />
              <span className="text-[11px] tabular-nums">{currentSentence + 1}/{sentences.length}</span>
            </div>
            <div className="flex items-center justify-center gap-2">
              <button onClick={() => jump(-1)} disabled={currentSentence === 0} aria-label="Önceki cümle" className={controlBtn}><SkipBack size={16} /></button>
              <button onClick={togglePlay} aria-label={playing ? 'Duraklat' : 'Dinle'} className="w-14 h-11 rounded-2xl bg-teal-600 hover:bg-teal-700 text-white flex items-center justify-center focus:outline-none focus-visible:ring-2 focus-visible:ring-teal-500">
                {playing ? <Pause size={18} /> : <Play size={18} />}
              </button>
              <button onClick={fullStop} aria-label="Durdur ve başa dön" className={controlBtn}><Square size={15} /></button>
              <button onClick={() => jump(1)} disabled={currentSentence >= sentences.length - 1} aria-label="Sonraki cümle" className={controlBtn}><SkipForward size={16} /></button>
            </div>
            <div className="max-w-sm mx-auto flex items-center gap-1.5">
              {RATE_LABELS.map((label, i) => (
                <button key={label} aria-pressed={rateIdx === i} onClick={() => changeRate(i)} className={`flex-1 min-h-[44px] px-1 rounded-lg text-[11px] font-bold ${rateIdx === i ? 'bg-teal-600 text-white' : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300'}`}>{label}</button>
              ))}
              <span className="w-px h-4 bg-slate-300 dark:bg-slate-700 mx-1" />
              {(['en-US', 'en-GB'] as TTSAccent[]).map((a) => (
                <button key={a} aria-pressed={accent === a} onClick={() => changeAccent(a)} className={`flex-1 min-h-[44px] px-1 rounded-lg text-[11px] font-bold ${accent === a ? 'bg-teal-600 text-white' : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300'}`}>{a === 'en-US' ? 'US' : 'UK'}</button>
              ))}
              <button onClick={() => setShowText((v) => !v)} aria-pressed={!showText} aria-label={showText ? 'Metni gizle' : 'Metni göster'} title={showText ? 'Metni gizle (salt dinleme)' : 'Metni göster'} className={`${controlBtn} shrink-0 !rounded-lg`}>
                {showText ? <EyeOff size={16} /> : <Eye size={16} />}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default ReadingPractice;
