import React, { useState, useEffect, useRef } from 'react';
import { ArrowLeft, ArrowRight, Check, X, Loader2, AlertCircle, RotateCcw, Volume2, Keyboard, ListChecks, HelpCircle, Eye, EyeOff } from 'lucide-react';
import { GrammarAnswerMode, GrammarQuestion, GrammarSentenceType } from '../types';
import { generateGrammarExercise, isGrammarAnswerCorrect } from '../services/geminiService';
import { speakEnglish } from '../services/ttsService';

interface GrammarPracticeProps {
  onExit: () => void;
  onRecordStudyTime?: (minutes: number, details?: any) => void;
}

const LEVELS = ['Karma', 'A1', 'A2', 'B1', 'B2', 'C1', 'C2'];

const TOPICS = [
  'Simple Present',
  'Present Continuous',
  'Simple Past',
  'Past Continuous',
  'Present Perfect',
  'Present Perfect Continuous',
  'Past Perfect',
  'Future (will)',
  'Future (be going to)',
  'Modal Verbs',
  'Passive Voice',
  'Conditionals',
];

const SENTENCE_TYPES: { id: GrammarSentenceType; label: string; symbol: string }[] = [
  { id: 'positive', label: 'Olumlu Cümle', symbol: '+' },
  { id: 'negative', label: 'Olumsuz Cümle', symbol: '−' },
  { id: 'question', label: 'Olumlu Soru', symbol: '?' },
  { id: 'negative_question', label: 'Olumsuz Soru', symbol: '!?' },
];

const SENTENCE_TYPE_BADGES: Record<GrammarSentenceType, { label: string; className: string }> = {
  positive: {
    label: 'Olumlu Cümle',
    className: 'bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-300 border-emerald-200 dark:border-emerald-800',
  },
  negative: {
    label: 'Olumsuz Cümle',
    className: 'bg-rose-50 dark:bg-rose-950/40 text-rose-700 dark:text-rose-300 border-rose-200 dark:border-rose-800',
  },
  question: {
    label: 'Olumlu Soru',
    className: 'bg-blue-50 dark:bg-blue-950/40 text-blue-700 dark:text-blue-300 border-blue-200 dark:border-blue-800',
  },
  negative_question: {
    label: 'Olumsuz Soru',
    className: 'bg-amber-50 dark:bg-amber-950/40 text-amber-700 dark:text-amber-300 border-amber-200 dark:border-amber-800',
  },
};

const QUESTION_COUNTS = [10, 20];

// Soru ekranında gizlenebilen ipucu etiketleri
const HINTS_STORAGE_KEY = 'wordingo_grammar_hints';

const loadHintVisibility = () => {
  const defaults = { topic: true, sentenceType: true };
  try {
    return { ...defaults, ...JSON.parse(localStorage.getItem(HINTS_STORAGE_KEY) || '{}') };
  } catch {
    return defaults;
  }
};

const hintToggleClass =
  'min-h-[44px] flex items-center group focus:outline-none';

const hintPillClass =
  'flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-semibold border group-focus-visible:ring-2 group-focus-visible:ring-blue-500';

const hiddenHintPillClass =
  'border-dashed border-slate-300 dark:border-slate-700 text-slate-500 dark:text-slate-400';

type Phase = 'setup' | 'generating' | 'playing' | 'finished';

const chipClass = (active: boolean) =>
  `min-h-[44px] px-3 py-2 rounded-xl border text-xs font-bold transition-colors active:scale-95 focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 ${
    active
      ? 'bg-blue-600 border-blue-600 text-white'
      : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-200 hover:border-blue-400 dark:hover:border-blue-500'
  }`;

const primaryButtonClass =
  'w-full bg-blue-600 hover:bg-blue-700 disabled:opacity-40 disabled:cursor-not-allowed text-white font-bold py-3.5 rounded-2xl transition-all active:scale-98 text-xs flex items-center justify-center gap-2';

const GrammarPractice: React.FC<GrammarPracticeProps> = ({ onExit, onRecordStudyTime }) => {
  const [phase, setPhase] = useState<Phase>('setup');
  const [level, setLevel] = useState('Karma');
  const [selectedTopics, setSelectedTopics] = useState<string[]>([TOPICS[0]]);
  const [selectedTypes, setSelectedTypes] = useState<GrammarSentenceType[]>([
    'positive',
    'negative',
    'question',
    'negative_question',
  ]);
  const [count, setCount] = useState(20);
  const [answerMode, setAnswerMode] = useState<GrammarAnswerMode>('choice');
  const [error, setError] = useState<string | null>(null);
  const [visibleHints, setVisibleHints] = useState(loadHintVisibility);

  const [questions, setQuestions] = useState<GrammarQuestion[]>([]);
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [currentIndex, setCurrentIndex] = useState(0);
  const [onlyWrong, setOnlyWrong] = useState(false);

  const startTimeRef = useRef(Date.now());
  // Çıkıştan sonra veya yeni istekten sonra gelen eski yanıtları yok saymak için
  const requestRef = useRef(0);

  useEffect(() => () => { requestRef.current++; }, []);

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [phase]);

  const toggleHint = (key: 'topic' | 'sentenceType') => {
    const next = { ...visibleHints, [key]: !visibleHints[key] };
    setVisibleHints(next);
    try {
      localStorage.setItem(HINTS_STORAGE_KEY, JSON.stringify(next));
    } catch {
      // Depolama kapalıysa tercih yalnızca bu oturumda geçerli olur
    }
  };

  const resetRound = (nextQuestions: GrammarQuestion[]) => {
    setQuestions(nextQuestions);
    setAnswers({});
    setCurrentIndex(0);
    setOnlyWrong(false);
    startTimeRef.current = Date.now();
    setPhase('playing');
  };

  const toggleTopic = (item: string) => {
    setSelectedTopics((prev) => {
      if (prev.includes(item)) {
        if (prev.length === 1) return prev; // En az bir konu seçili kalmalı
        return prev.filter((t) => t !== item);
      }
      return [...prev, item];
    });
  };

  const selectAllTopics = () => setSelectedTopics([...TOPICS]);
  const resetTopics = () => setSelectedTopics([TOPICS[0]]);

  const toggleSentenceType = (typeId: GrammarSentenceType) => {
    setSelectedTypes((prev) => {
      if (prev.includes(typeId)) {
        if (prev.length === 1) return prev; // En az bir cümle türü seçili kalmalı
        return prev.filter((t) => t !== typeId);
      }
      return [...prev, typeId];
    });
  };

  const selectAllSentenceTypes = () =>
    setSelectedTypes(['positive', 'negative', 'question', 'negative_question']);

  const generate = async () => {
    const requestId = ++requestRef.current;
    setError(null);
    setPhase('generating');
    try {
      const generated = await generateGrammarExercise(selectedTopics, level, count, selectedTypes);
      if (requestId !== requestRef.current) return;
      resetRound(generated);
    } catch (err) {
      if (requestId !== requestRef.current) return;
      console.error('Failed to generate grammar exercise', err);
      setError(
        (err as { status?: number })?.status === 429
          ? 'Yapay zeka kullanım kotası doldu. Biraz sonra veya yarın tekrar deneyin.'
          : 'Cümleler oluşturulurken bir sorun oluştu. Lütfen tekrar deneyin.'
      );
      setPhase('setup');
    }
  };

  const cancelGeneration = () => {
    requestRef.current++;
    setPhase('setup');
  };

  const setAnswer = (questionId: string, value: string) => {
    setAnswers((prev) => ({ ...prev, [questionId]: value }));
  };

  const finish = () => {
    setPhase('finished');
    if (onRecordStudyTime) {
      const minutes = Math.max(1, Math.round((Date.now() - startTimeRef.current) / 60000));
      const topicTitle =
        selectedTopics.length === 1
          ? selectedTopics[0]
          : `${selectedTopics.length} Konu (${selectedTopics.slice(0, 2).join(', ')}...)`;
      onRecordStudyTime(minutes, {
        type: 'grammar',
        title: `Gramer: ${topicTitle}`,
        wordsCount: questions.length,
        groupCompleted: true,
      });
    }
  };

  const goNext = () => {
    if (currentIndex < questions.length - 1) {
      setCurrentIndex((i) => i + 1);
    } else {
      finish();
    }
  };

  const handleExitRound = () => {
    if (Object.keys(answers).length > 0 && !window.confirm('Alıştırmadan çıkılsın mı? Cevaplarınız silinecek.')) return;
    setPhase('setup');
  };

  // Seçmeli modda klavye kısayolları: 1-4 şık seçer, Enter ilerler
  useEffect(() => {
    if (phase !== 'playing' || answerMode !== 'choice') return;

    const handleKeyDown = (e: KeyboardEvent) => {
      const currentQuestion = questions[currentIndex];
      if (!currentQuestion || e.ctrlKey || e.metaKey || e.altKey) return;

      const option = currentQuestion.options[Number(e.key) - 1];
      if (option) {
        e.preventDefault();
        setAnswer(currentQuestion.id, option);
      } else if (e.key === 'Enter' && answers[currentQuestion.id] && !(e.target instanceof HTMLButtonElement)) {
        e.preventDefault();
        goNext();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [phase, answerMode, questions, currentIndex, answers]);

  const renderHeader = (title: string, onBack: () => void, backLabel: string) => (
    <div className="flex items-center px-4 py-3 border-b border-slate-200/80 dark:border-slate-800/80 bg-white/80 dark:bg-slate-900/80 backdrop-blur-md">
      <button
        onClick={onBack}
        className="flex items-center justify-center w-11 h-11 rounded-2xl bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:bg-slate-200 dark:hover:bg-slate-700 transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500"
        title={backLabel}
        aria-label={backLabel}
      >
        <ArrowLeft size={18} />
      </button>
      <span className="font-bold text-sm text-slate-900 dark:text-white mx-auto pr-11 truncate max-w-[240px] text-center">{title}</span>
    </div>
  );

  const pageClass =
    'min-h-screen flex flex-col bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 safe-area-inset-top safe-area-inset-bottom';

  if (phase === 'setup') {
    return (
      <div className={pageClass}>
        {renderHeader('Gramer Pratiği', onExit, "Dashboard'a dön")}
        <div className="flex-1 px-4 sm:px-6 max-w-lg mx-auto w-full py-6 pb-mobile-nav space-y-6">
          {error && (
            <div role="alert" className="p-4 rounded-2xl bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-900/50 flex items-center gap-3 text-rose-600 dark:text-rose-400 text-xs">
              <AlertCircle size={18} className="shrink-0" />
              <span>{error}</span>
            </div>
          )}

          <fieldset>
            <div className="flex items-center justify-between mb-2">
              <legend className="text-sm font-bold">Seviye (Zorluk / Kelime Dağarcığı)</legend>
            </div>
            <div className="grid grid-cols-4 sm:grid-cols-7 gap-1.5 sm:gap-2">
              {LEVELS.map((item) => (
                <button
                  key={item}
                  type="button"
                  aria-pressed={level === item}
                  onClick={() => setLevel(item)}
                  className={chipClass(level === item)}
                >
                  {item}
                </button>
              ))}
            </div>
            <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-2 flex items-center gap-1.5">
              <HelpCircle size={13} className="shrink-0 text-slate-400" />
              <span>Gramer kuralları sabittir; seviye cümlelerin kelime zorluğunu ve bağlamını belirler.</span>
            </p>
          </fieldset>

          <fieldset>
            <div className="flex items-center justify-between mb-2">
              <legend className="text-sm font-bold">
                Konular <span className="text-xs font-normal text-slate-500">({selectedTopics.length} seçildi)</span>
              </legend>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={selectAllTopics}
                  className="text-xs text-blue-600 dark:text-blue-400 hover:underline font-semibold"
                >
                  Tümünü Seç
                </button>
                <span className="text-slate-300 dark:text-slate-700">·</span>
                <button
                  type="button"
                  onClick={resetTopics}
                  className="text-xs text-slate-500 hover:text-slate-700 dark:hover:text-slate-300 font-semibold"
                >
                  Tek Konu
                </button>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-2">
              {TOPICS.map((item) => {
                const isSelected = selectedTopics.includes(item);
                return (
                  <button
                    key={item}
                    type="button"
                    aria-pressed={isSelected}
                    onClick={() => toggleTopic(item)}
                    className={`${chipClass(isSelected)} flex items-center justify-between text-left`}
                  >
                    <span className="truncate pr-1">{item}</span>
                    {isSelected && <Check size={14} className="shrink-0 text-white" />}
                  </button>
                );
              })}
            </div>
          </fieldset>

          <fieldset>
            <div className="flex items-center justify-between mb-2">
              <legend className="text-sm font-bold">
                Cümle Türleri <span className="text-xs font-normal text-slate-500">({selectedTypes.length}/4 seçildi)</span>
              </legend>
              <button
                type="button"
                onClick={selectAllSentenceTypes}
                className="text-xs text-blue-600 dark:text-blue-400 hover:underline font-semibold"
              >
                Tümü
              </button>
            </div>
            <div className="grid grid-cols-2 gap-2">
              {SENTENCE_TYPES.map((st) => {
                const isSelected = selectedTypes.includes(st.id);
                return (
                  <button
                    key={st.id}
                    type="button"
                    aria-pressed={isSelected}
                    onClick={() => toggleSentenceType(st.id)}
                    className={`${chipClass(isSelected)} flex items-center justify-between`}
                  >
                    <span className="flex items-center gap-1.5 truncate">
                      <span className="font-mono text-xs opacity-80">[{st.symbol}]</span>
                      <span>{st.label}</span>
                    </span>
                    {isSelected && <Check size={14} className="shrink-0 text-white" />}
                  </button>
                );
              })}
            </div>
          </fieldset>

          <fieldset>
            <legend className="text-sm font-bold mb-2">Cümle sayısı</legend>
            <div className="grid grid-cols-2 gap-2">
              {QUESTION_COUNTS.map((item) => (
                <button key={item} type="button" aria-pressed={count === item} onClick={() => setCount(item)} className={chipClass(count === item)}>
                  {item} cümle
                </button>
              ))}
            </div>
          </fieldset>

          <fieldset>
            <legend className="text-sm font-bold mb-2">Cevaplama şekli</legend>
            <div className="grid grid-cols-2 gap-2">
              <button type="button" aria-pressed={answerMode === 'choice'} onClick={() => setAnswerMode('choice')} className={`${chipClass(answerMode === 'choice')} flex items-center justify-center gap-2`}>
                <ListChecks size={16} />
                <span>Şıklardan seç</span>
              </button>
              <button type="button" aria-pressed={answerMode === 'type'} onClick={() => setAnswerMode('type')} className={`${chipClass(answerMode === 'type')} flex items-center justify-center gap-2`}>
                <Keyboard size={16} />
                <span>Kendim yazacağım</span>
              </button>
            </div>
          </fieldset>

          <fieldset>
            <legend className="text-sm font-bold mb-2">Soru üstündeki ipuçları</legend>
            <div className="grid grid-cols-2 gap-2">
              {([
                { key: 'topic', label: 'Konu' },
                { key: 'sentenceType', label: 'Cümle türü' },
              ] as const).map(({ key, label }) => (
                <button
                  key={key}
                  type="button"
                  aria-pressed={visibleHints[key]}
                  onClick={() => toggleHint(key)}
                  className={`${chipClass(visibleHints[key])} flex items-center justify-center gap-2`}
                >
                  {visibleHints[key] ? <Eye size={16} /> : <EyeOff size={16} />}
                  <span>{label}</span>
                </button>
              ))}
            </div>
            <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-2 flex items-center gap-1.5">
              <HelpCircle size={13} className="shrink-0 text-slate-400" />
              <span>Cümlenin anlamından kendiniz çıkarmak isterseniz kapatın. Alıştırma sırasında da açıp kapatabilirsiniz.</span>
            </p>
          </fieldset>

          <button type="button" onClick={generate} className={primaryButtonClass}>
            <span>Alıştırmayı Oluştur</span>
            <ArrowRight size={16} />
          </button>
        </div>
      </div>
    );
  }

  if (phase === 'generating') {
    const topicSummary = selectedTopics.length === 1
      ? selectedTopics[0]
      : `${selectedTopics.length} konu (${selectedTopics.slice(0, 2).join(', ')}${selectedTopics.length > 2 ? '...' : ''})`;

    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 px-6 text-center">
        <div className="w-16 h-16 rounded-3xl bg-blue-50 dark:bg-blue-950/50 text-blue-600 flex items-center justify-center mb-5">
          <Loader2 className="h-8 w-8 animate-spin" />
        </div>
        <h2 className="text-xl font-extrabold text-slate-900 dark:text-white mb-1.5">Alıştırma Hazırlanıyor</h2>
        <p className="text-xs text-slate-500 dark:text-slate-400 max-w-xs leading-relaxed">
          Yapay zeka {level === 'Karma' ? 'Karma seviyede' : `${level} seviyesinde`} {count} adet {topicSummary} cümlesi üretiyor...
        </p>
        <button type="button" onClick={cancelGeneration} className="mt-6 min-h-[44px] px-5 text-xs font-semibold text-slate-500 hover:text-slate-900 dark:hover:text-white">
          Vazgeç
        </button>
      </div>
    );
  }

  if (phase === 'finished') {
    const results = questions.map((q, index) => {
      const userAnswer = (answers[q.id] || '').trim();
      return { question: q, index, userAnswer, correct: isGrammarAnswerCorrect(q, userAnswer) };
    });
    const score = results.filter((r) => r.correct).length;
    const wrong = results.filter((r) => !r.correct);
    const visibleResults = onlyWrong ? wrong : results;

    const topicSummary = selectedTopics.length === 1
      ? selectedTopics[0]
      : `${selectedTopics.length} Farklı Konu`;

    return (
      <div className={pageClass}>
        {renderHeader('Sonuçlar', onExit, "Dashboard'a dön")}
        <div className="flex-1 px-4 sm:px-6 max-w-lg mx-auto w-full py-6 pb-mobile-nav space-y-4">
          <div className="text-center">
            <div className="text-4xl font-extrabold text-blue-600 dark:text-blue-400">%{Math.round((score / questions.length) * 100)}</div>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">{topicSummary} · {level}</p>
          </div>

          <div className="grid grid-cols-2 gap-3 text-center">
            <div className="bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 p-4 rounded-2xl">
              <div className="text-xl font-bold text-emerald-600 dark:text-emerald-400">{score}</div>
              <div className="text-xs text-slate-600 dark:text-slate-400 font-medium">Doğru</div>
            </div>
            <div className="bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 p-4 rounded-2xl">
              <div className="text-xl font-bold text-rose-600 dark:text-rose-400">{wrong.length}</div>
              <div className="text-xs text-slate-600 dark:text-slate-400 font-medium">Yanlış / Boş</div>
            </div>
          </div>

          {wrong.length > 0 && (
            <div className="grid grid-cols-2 gap-2">
              <button type="button" aria-pressed={!onlyWrong} onClick={() => setOnlyWrong(false)} className={chipClass(!onlyWrong)}>
                Tümü ({results.length})
              </button>
              <button type="button" aria-pressed={onlyWrong} onClick={() => setOnlyWrong(true)} className={chipClass(onlyWrong)}>
                Yanlışlar ({wrong.length})
              </button>
            </div>
          )}

          <ol className="space-y-3">
            {visibleResults.map(({ question: q, index, userAnswer, correct }) => {
              const [before, after] = q.sentence.split('___');
              return (
                <li
                  key={q.id}
                  className={`p-4 rounded-2xl border bg-white dark:bg-slate-900 ${
                    correct ? 'border-emerald-300 dark:border-emerald-800' : 'border-rose-300 dark:border-rose-800'
                  }`}
                >
                  <div className="flex items-center justify-between mb-2">
                    <span className={`flex items-center gap-1.5 text-xs font-bold ${correct ? 'text-emerald-600 dark:text-emerald-400' : 'text-rose-600 dark:text-rose-400'}`}>
                      {correct ? <Check size={14} /> : <X size={14} />}
                      {index + 1}. {correct ? 'Doğru' : userAnswer ? 'Yanlış' : 'Boş'}
                    </span>
                    <div className="flex items-center gap-1.5">
                      {q.sentenceType && SENTENCE_TYPE_BADGES[q.sentenceType] && (
                        <span className={`px-2 py-0.5 rounded-full text-[10px] font-semibold border ${SENTENCE_TYPE_BADGES[q.sentenceType].className}`}>
                          {SENTENCE_TYPE_BADGES[q.sentenceType].label}
                        </span>
                      )}
                      <button
                        type="button"
                        onClick={() => speakEnglish(`${before}${q.answer}${after}`)}
                        className="w-8 h-8 flex items-center justify-center rounded-xl text-slate-400 hover:text-blue-600 focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500"
                        aria-label={`${index + 1}. cümleyi dinle`}
                      >
                        <Volume2 size={16} />
                      </button>
                    </div>
                  </div>

                  {q.topic && (
                    <div className="mb-2">
                      <span className="inline-block px-2 py-0.5 rounded-md text-[10px] font-medium bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 border border-slate-200/50 dark:border-slate-700/50">
                        {q.topic}
                      </span>
                    </div>
                  )}

                  <p className="text-sm font-semibold text-slate-900 dark:text-white">
                    {before}
                    <span className="text-emerald-600 dark:text-emerald-400 underline underline-offset-4">{q.answer}</span>
                    {after}
                  </p>
                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">{q.tr}</p>
                  {!correct && (
                    <p className="text-xs mt-2">
                      <span className="text-slate-500 dark:text-slate-400">Cevabınız: </span>
                      <span className="text-rose-600 dark:text-rose-400 font-semibold">{userAnswer || '—'}</span>
                    </p>
                  )}
                  {q.explanation && (
                    <p className="text-xs text-slate-600 dark:text-slate-300 mt-2 pt-2 border-t border-slate-100 dark:border-slate-800">
                      {q.explanation}
                    </p>
                  )}
                </li>
              );
            })}
          </ol>

          <div className="space-y-2.5 pt-2">
            <button type="button" onClick={generate} className={primaryButtonClass}>
              <span>Yeni Cümleler Üret</span>
              <ArrowRight size={16} />
            </button>
            {wrong.length > 0 && (
              <button type="button" onClick={() => resetRound(wrong.map((r) => r.question))} className={`${chipClass(false)} w-full flex items-center justify-center gap-2`}>
                <RotateCcw size={16} />
                <span>Sadece Yanlışları Tekrar Çöz ({wrong.length})</span>
              </button>
            )}
            <button type="button" onClick={() => setPhase('setup')} className={`${chipClass(false)} w-full`}>
              Seviye veya Konu Değiştir
            </button>
          </div>
        </div>
      </div>
    );
  }

  // Aktif soru
  const question = questions[currentIndex];
  const [before, after] = question.sentence.split('___');
  const currentAnswer = answers[question.id] || '';
  const isLast = currentIndex === questions.length - 1;
  const answeredCount = questions.filter((q) => (answers[q.id] || '').trim()).length;

  // Konu gizliyken başlık da konuyu ele vermemeli
  const headerTopic = visibleHints.topic
    ? question.topic || (selectedTopics.length === 1 ? selectedTopics[0] : undefined)
    : undefined;
  const activeHeaderTitle = `${headerTopic || 'Gramer'} · ${currentIndex + 1} / ${questions.length}`;
  const typeBadge = question.sentenceType ? SENTENCE_TYPE_BADGES[question.sentenceType] : undefined;

  return (
    <div className={pageClass}>
      {renderHeader(activeHeaderTitle, handleExitRound, 'Alıştırmadan çık')}
      <div className="h-1 bg-slate-100 dark:bg-slate-800 w-full">
        <div className="h-full bg-blue-600 transition-all duration-300" style={{ width: `${((currentIndex + 1) / questions.length) * 100}%` }} />
      </div>

      <form
        onSubmit={(e) => {
          e.preventDefault();
          goNext();
        }}
        className="flex-1 flex flex-col justify-center px-4 sm:px-6 py-6 max-w-lg mx-auto w-full space-y-5"
      >
        {/* Soru Rozetleri: Konu ve Cümle Türü (dokununca gizlenir / gösterilir) */}
        <div className="flex items-center justify-center gap-2 flex-wrap">
          {question.topic && (
            <button
              type="button"
              onClick={(e) => {
                e.currentTarget.blur();
                toggleHint('topic');
              }}
              className={hintToggleClass}
              title={visibleHints.topic ? 'Konuyu gizle' : 'Konuyu göster'}
              aria-label={visibleHints.topic ? `Konu: ${question.topic}. Gizle` : 'Konuyu göster'}
            >
              <span
                className={`${hintPillClass} ${
                  visibleHints.topic
                    ? 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-700'
                    : hiddenHintPillClass
                }`}
              >
                {visibleHints.topic ? question.topic : 'Konu'}
                {visibleHints.topic ? <EyeOff size={12} className="opacity-60" /> : <Eye size={12} />}
              </span>
            </button>
          )}
          {typeBadge && (
            <button
              type="button"
              onClick={(e) => {
                e.currentTarget.blur();
                toggleHint('sentenceType');
              }}
              className={hintToggleClass}
              title={visibleHints.sentenceType ? 'Cümle türünü gizle' : 'Cümle türünü göster'}
              aria-label={visibleHints.sentenceType ? `Cümle türü: ${typeBadge.label}. Gizle` : 'Cümle türünü göster'}
            >
              <span className={`${hintPillClass} ${visibleHints.sentenceType ? typeBadge.className : hiddenHintPillClass}`}>
                {visibleHints.sentenceType ? typeBadge.label : 'Cümle türü'}
                {visibleHints.sentenceType ? <EyeOff size={12} className="opacity-60" /> : <Eye size={12} />}
              </span>
            </button>
          )}
        </div>

        <div className="text-center">
          <p className="text-xl sm:text-2xl font-bold leading-relaxed text-slate-900 dark:text-white">
            {before}
            <span className={`inline-block min-w-[5rem] px-2 border-b-2 ${currentAnswer ? 'border-blue-600 text-blue-600 dark:text-blue-400' : 'border-slate-400'}`}>
              {currentAnswer || ' '}
            </span>
            {after}
          </p>
          <p className="mt-3 text-sm font-semibold text-slate-500 dark:text-slate-400">({question.baseVerb})</p>
        </div>

        {answerMode === 'choice' ? (
          <div key={question.id} className="space-y-3">
            {question.options.map((option, idx) => (
              <button
                key={option}
                type="button"
                aria-pressed={currentAnswer === option}
                onClick={(e) => {
                  e.currentTarget.blur();
                  setAnswer(question.id, option);
                }}
                className={`relative w-full min-h-[52px] px-10 py-3 rounded-2xl border-2 text-sm sm:text-base font-semibold transition-colors active:scale-98 focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 ${
                  currentAnswer === option
                    ? 'bg-blue-50 dark:bg-blue-950/40 border-blue-600 text-blue-700 dark:text-blue-300'
                    : 'bg-white dark:bg-slate-900 border-slate-200/80 dark:border-slate-800 text-slate-800 dark:text-slate-100'
                }`}
              >
                <span className="hidden sm:inline-block absolute left-4 text-xs font-mono text-slate-400">{idx + 1}</span>
                {option}
              </button>
            ))}
          </div>
        ) : (
          <input
            key={question.id}
            type="text"
            autoFocus
            value={currentAnswer}
            onChange={(e) => setAnswer(question.id, e.target.value)}
            placeholder="Boşluğa gelecek ifadeyi yazın"
            aria-label="Cevabınız"
            autoComplete="off"
            autoCapitalize="off"
            autoCorrect="off"
            spellCheck={false}
            enterKeyHint={isLast ? 'done' : 'next'}
            className="w-full px-4 py-3.5 rounded-2xl border-2 border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-base font-semibold text-center focus:outline-none focus:border-blue-600"
          />
        )}

        <div className="flex gap-2">
          <button
            type="button"
            onClick={() => setCurrentIndex((i) => i - 1)}
            disabled={currentIndex === 0}
            className={`${chipClass(false)} px-4 disabled:opacity-40`}
            aria-label="Önceki soru"
          >
            <ArrowLeft size={16} />
          </button>
          <button type="submit" className={primaryButtonClass}>
            <span>{isLast ? 'Bitir ve Sonuçları Gör' : currentAnswer.trim() ? 'Sonraki' : 'Boş Geç'}</span>
            <ArrowRight size={16} />
          </button>
        </div>
        <p className="text-center text-xs text-slate-500">
          {answeredCount} / {questions.length} cevaplandı · Doğru ve yanlışlar alıştırma sonunda gösterilir
        </p>
      </form>
    </div>
  );
};

export default GrammarPractice;
