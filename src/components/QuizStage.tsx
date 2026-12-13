import React, { useState } from 'react';
import { Check, ChevronRight, Lightbulb, RefreshCw, X } from 'lucide-react';
import { generateRandomQuestions, type RandomQuizQuestion } from '../data/courseData';
import { playSoftTone, playSuccessChime, playTurnSound } from '../utils/sound';
import { InteractiveArrayCanvas } from './InteractiveArrayCanvas';

interface QuizStageProps {
  onBackToLesson: () => void;
}

export const QuizStage: React.FC<QuizStageProps> = ({ onBackToLesson }) => {
  const [questions, setQuestions] = useState<RandomQuizQuestion[]>(() => generateRandomQuestions(5));
  const [index, setIndex] = useState(0);
  const [inputValue, setInputValue] = useState('');
  const [status, setStatus] = useState<'idle' | 'correct' | 'wrong'>('idle');
  const [showHint, setShowHint] = useState(false);
  const [score, setScore] = useState(0);
  const [solvedSet, setSolvedSet] = useState<Set<number>>(new Set());
  const [finished, setFinished] = useState(false);

  const currentQ = questions[index];

  const handleSubmit = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    const numeric = parseInt(inputValue.trim(), 10);
    if (Number.isNaN(numeric)) return;

    if (numeric === currentQ.answer) {
      setStatus('correct');
      if (!solvedSet.has(index)) {
        const nextSet = new Set(solvedSet);
        nextSet.add(index);
        setSolvedSet(nextSet);
        setScore((s) => s + 1);
      }
      playSuccessChime();
    } else {
      setStatus('wrong');
      playSoftTone(260, 0.14, 'sawtooth');
    }
  };

  const handleNext = () => {
    playTurnSound();
    if (index + 1 >= questions.length) {
      setFinished(true);
      playSuccessChime();
      return;
    }
    setIndex((i) => i + 1);
    setInputValue('');
    setStatus('idle');
    setShowHint(false);
  };

  const handleRestartFive = () => {
    playTurnSound();
    setQuestions(generateRandomQuestions(5));
    setIndex(0);
    setInputValue('');
    setStatus('idle');
    setShowHint(false);
    setScore(0);
    setSolvedSet(new Set());
    setFinished(false);
  };

  if (finished) {
    return (
      <div className="flex h-full w-full flex-col items-center justify-center gap-8 animate-envelope-zoom">
        <div className="flex flex-col items-center gap-4 rounded-3xl border border-slate-200 bg-white px-14 py-12 shadow-sm">
          <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-emerald-50 text-emerald-600">
            <Check className="h-9 w-9" />
          </div>
          <div className="font-math text-5xl font-bold tracking-tight text-slate-900">
            {score} / {questions.length}
          </div>
          <div className="mt-4 flex items-center gap-3">
            <button
              type="button"
              onClick={handleRestartFive}
              className="flex items-center gap-2 rounded-xl bg-sky-600 px-6 py-3 text-base font-semibold text-white shadow-xs transition-colors hover:bg-sky-700 whitespace-nowrap"
            >
              <RefreshCw className="h-4 w-4" />
              <span>再来 5 题</span>
            </button>
            <button
              type="button"
              onClick={onBackToLesson}
              className="rounded-xl border border-slate-200 bg-white px-6 py-3 text-base font-semibold text-slate-700 transition-colors hover:bg-slate-50 whitespace-nowrap"
            >
              返回课件
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="grid h-full w-full grid-cols-1 items-center gap-8 lg:grid-cols-12">
      {/* Left Column: Answer Controls & Feedback */}
      <div className="flex flex-col items-start justify-center gap-6 lg:col-span-5 animate-sprint-enter-right">
        <div className="font-math text-2xl font-bold text-slate-800">
          {index + 1} / {questions.length}
        </div>

        <form onSubmit={handleSubmit} className="flex flex-wrap items-center gap-3">
          <input
            type="number"
            inputMode="numeric"
            min={1}
            max={300}
            value={inputValue}
            onChange={(e) => {
              setInputValue(e.target.value);
              if (status !== 'idle') setStatus('idle');
            }}
            placeholder="?"
            className="font-math h-14 w-28 rounded-xl border-2 border-slate-300 bg-white px-4 text-center text-2xl font-bold text-slate-900 outline-none transition-colors focus:border-sky-600"
          />

          <button
            type="submit"
            className="h-14 rounded-xl bg-sky-600 px-6 text-base font-semibold text-white shadow-xs transition-colors hover:bg-sky-700 whitespace-nowrap"
          >
            提交
          </button>

          <button
            type="button"
            onClick={() => {
              setShowHint((v) => !v);
              playSoftTone(580, 0.06);
            }}
            className="flex h-14 items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-4 text-sm font-semibold text-slate-700 transition-colors hover:bg-slate-50 whitespace-nowrap"
          >
            <Lightbulb className="h-4 w-4 text-amber-500" />
            <span>算式</span>
          </button>
        </form>

        {/* Interactive Feedback */}
        {status === 'correct' && (
          <div className="flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-2.5 text-base font-semibold text-emerald-700 animate-step-pop">
            <Check className="h-5 w-5" />
            <span>正确 · {currentQ.answer}</span>
          </div>
        )}

        {status === 'wrong' && (
          <div className="flex items-center gap-2 rounded-xl border border-rose-200 bg-rose-50 px-4 py-2.5 text-base font-semibold text-rose-700 animate-step-pop">
            <X className="h-5 w-5" />
            <span>再试一次</span>
          </div>
        )}

        {(showHint || status === 'correct') && (
          <div className="font-math rounded-xl border border-slate-200 bg-white px-5 py-3 text-xl font-bold text-red-600 shadow-xs animate-step-pop">
            {currentQ.hintFormula}
          </div>
        )}

        {status === 'correct' && (
          <button
            type="button"
            onClick={handleNext}
            className="flex items-center gap-2 rounded-xl bg-emerald-600 px-6 py-3 text-base font-semibold text-white shadow-xs transition-colors hover:bg-emerald-700 animate-step-pop whitespace-nowrap"
          >
            <span>{index + 1 >= questions.length ? '完成' : '下一题'}</span>
            <ChevronRight className="h-5 w-5" />
          </button>
        )}
      </div>

      {/* Right Column: Interactive Array Canvas with Bottom-Right Lasso & Add-Dot */}
      <div className="flex items-center justify-center lg:col-span-7">
        <div className="w-full max-w-[540px] aspect-[4/3]">
          <InteractiveArrayCanvas
            scene={currentQ.scene}
            showPresetAnnotations={false}
            resetSignal={currentQ.id}
            className="h-full w-full"
          />
        </div>
      </div>
    </div>
  );
};
